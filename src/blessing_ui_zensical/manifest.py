"""Shared allowlist and JSON Schema validators."""

import json
from dataclasses import dataclass
from pathlib import Path

from jsonschema import Draft202012Validator


@dataclass(frozen=True)
class Component:
    body: bool
    validator: Draft202012Validator

    def validate(self, props: object) -> None:
        error = next(self.validator.iter_errors(props), None)
        if error:
            raise ValueError(f"{error.json_path}: {error.message}")


def load_manifest() -> dict[str, Component]:
    path = Path(__file__).with_name("components.json")
    if not path.exists():  # Editable installation
        path = Path(__file__).parents[2] / "components.json"
    result = {}
    for name, spec in json.loads(path.read_text(encoding="utf-8")).items():
        Draft202012Validator.check_schema(spec["props"])
        result[name] = Component(spec["body"], Draft202012Validator(spec["props"]))
    return result


COMPONENTS = load_manifest()
