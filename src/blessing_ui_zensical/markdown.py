"""Emit validated island containers while leaving body rendering to Markdown."""

import json
import logging
import re
import shlex
from xml.etree import ElementTree as ET

from markdown.blockprocessors import BlockProcessor
from markdown.extensions import Extension
from markdown.util import AtomicString

from .manifest import COMPONENTS

log = logging.getLogger(__name__)


class BlessingUIExtension(Extension):
    def __init__(self, **kwargs):
        self.config = {"strict": [False, "Raise on invalid Blessing UI blocks"]}
        super().__init__(**kwargs)

    def extendMarkdown(self, md):
        processor = BlessBlock(md.parser, self.getConfig("strict"))
        md.parser.blockprocessors.register(processor, "blessing_ui", 105)


class BlessBlock(BlockProcessor):
    start = re.compile(r"^ {0,3}:::bless(?:\s|$)")
    end = re.compile(r"^ {0,3}:::[ \t]*$", re.MULTILINE)

    def __init__(self, parser, strict):
        super().__init__(parser)
        self.strict = strict

    def test(self, parent, block):
        return self.start.match(block) is not None

    def run(self, parent, blocks):
        header, _, first = blocks.pop(0).partition("\n")
        parts = header.split(maxsplit=2)
        name = parts[1] if len(parts) > 1 else ""
        try:
            body = self._body(first, blocks)
            if name not in COMPONENTS:
                raise ValueError("unknown component")
            spec = COMPONENTS[name]
            props = (
                _props(parts[2], spec.validator.schema["properties"])
                if len(parts) == 3
                else {}
            )
            spec.validate(props)
            if body and not spec.body:
                raise ValueError("does not accept a Markdown body")
            # Escape entity starts too, since Markdown preserves existing entities.
            data = json.dumps(props, allow_nan=False, separators=(",", ":"))
            data = (
                data.replace("&", r"\u0026")
                .replace("<", r"\u003c")
                .replace(">", r"\u003e")
            )
        except ValueError as exc:
            context = self.parser.md.preprocessors
            page = (
                getattr(context["rendering_context"], "page", None)
                if "rendering_context" in context
                else None
            )
            message = f"{getattr(page, 'path', '<markdown>')}: :::bless {name}: {exc}"
            if self.strict:
                raise ValueError(message) from exc
            log.warning("%s", message)
            ET.SubElement(parent, "p", role="alert").text = AtomicString(
                f"Component unavailable: {name}"
            )
            return

        node = ET.SubElement(
            parent,
            "div",
            {
                "class": "bless-island",
                "data-bless": name,
                "data-props": data,
            },
        )
        if body:
            self.parser.parseChunk(node, body)
        if not spec.body or "items" in props or "steps" in props:
            _fallback(ET.SubElement(node, "div", {"data-bless-fallback": ""}), props)

    def _body(self, first, blocks):
        chunks = [first]
        for index in range(len(blocks) + 1):
            if index:
                chunks.append(blocks[index - 1])
            match = self.end.search(chunks[-1])
            if match:
                del blocks[:index]
                tail = chunks[-1][match.end() :].lstrip("\n")
                if tail:
                    blocks.insert(0, tail)
                chunks[-1] = chunks[-1][: match.start()]
                return "\n\n".join(chunks).strip("\n")
        raise ValueError("missing closing :::")


def _props(raw, fields):
    if raw.startswith(("{", "[")):
        return json.loads(raw)
    result = {}
    for token in shlex.split(raw):
        key, sep, value = token.partition("=")
        if not sep or key in result:
            raise ValueError(f"expected unique key=value, got {token!r}")
        if fields.get(key, {}).get("type") == "string":
            result[key] = value
            continue
        try:
            result[key] = json.loads(value)
        except json.JSONDecodeError:
            result[key] = value
    return result


def _fallback(node, props):
    # Text nodes keep prop values out of the Markdown/HTML parser.
    if isinstance(props.get("columns"), list):
        _table_fallback(node, props)
        return
    records = (
        props.get("items")
        or props.get("steps")
        or props.get("features")
        or props.get("states")
        or props.get("segments")
    )
    for record in records or [props]:
        line = " — ".join(str(v) for v in record.values() if isinstance(v, (str, int)))
        if line:
            ET.SubElement(node, "p").text = AtomicString(line)


def _table_fallback(node, props):
    """Render only the configured columns, in the same order as the island."""
    table = ET.SubElement(node, "table")
    if props.get("caption"):
        ET.SubElement(table, "caption").text = AtomicString(props["caption"])
    columns = props["columns"]
    header = ET.SubElement(ET.SubElement(table, "thead"), "tr")
    for column in columns:
        ET.SubElement(header, "th", scope="col").text = AtomicString(column["label"])

    body = ET.SubElement(table, "tbody")
    if not props["rows"]:
        row = ET.SubElement(body, "tr")
        ET.SubElement(row, "td", colspan=str(len(columns))).text = "No rows."
        return
    for record in props["rows"]:
        row = ET.SubElement(body, "tr")
        for column in columns:
            value = record.get(column["key"])
            ET.SubElement(row, "td").text = AtomicString(_cell_text(value))


def _cell_text(value):
    if value is None:
        return ""
    if isinstance(value, dict):
        return str(value.get("label") or value.get("badge") or "")
    return str(value)
