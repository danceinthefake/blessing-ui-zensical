import json
from html.parser import HTMLParser

import markdown
import pytest
from hypothesis import given, strategies as st

from blessing_ui_zensical.markdown import BlessingUIExtension


def render(text, strict=True):
    return markdown.markdown(text, extensions=[BlessingUIExtension(strict=strict)])


def test_multiple_blocks_and_nested_markdown():
    html = render(""":::bless BlessAlert title="Hello world" dismissible=true
**Attention**

- one
- two
:::
:::bless BlessBadge
`stable`
:::
Next""")
    assert html.count("data-bless=") == 2
    assert "<strong>Attention</strong>" in html and "<li>two</li>" in html
    assert "<code>stable</code>" in html and "<p>Next</p>" in html
    assert "Hello world" in html


@pytest.mark.parametrize(
    "header",
    [
        "Unknown",
        "BlessBadge {",
        "BlessAlert evil=true",
        "BlessCopyButton",
        'BlessTabs {"items":[{"label":123}]}',
        "BlessBadge color=purple",
        "BlessCard []",
        "BlessReadMore lines=0",
    ],
)
def test_invalid(header, caplog):
    text = f":::bless {header}\n:::"
    with pytest.raises(ValueError, match=":::bless"):
        render(text)
    assert 'role="alert"' in render(text, False)
    assert "<markdown>" in caplog.text


class Reader(HTMLParser):
    def handle_starttag(self, tag, attrs):
        assert tag == "div"
        self.attrs = dict(attrs)


@given(st.text() | st.sampled_from(['"><script>alert(1)</script>', "&quot;", "<b>"]))
def test_round_trip(title):
    props = {"title": title}
    markup = render(f":::bless BlessAlert {json.dumps(props)}\n:::")
    reader = Reader()
    reader.feed(markup)
    assert set(reader.attrs) == {"class", "data-bless", "data-props"}
    assert json.loads(reader.attrs["data-props"]) == props


@given(st.text().filter(lambda text: ":::bless" not in text))
def test_passthrough(text):
    assert render(text) == markdown.markdown(text)


def test_quoted_numeric_string_and_literal_fallback():
    html = render(':::bless BlessCopyButton value="123"\n:::')
    assert "<p>123</p>" in html
    html = render(':::bless BlessCopyButton {"value":"<script>alert(1)</script>"}\n:::')
    assert "<script>" not in html
    assert "&lt;script&gt;" in html


def test_unterminated_and_body_contract():
    with pytest.raises(ValueError, match="closing"):
        render(":::bless BlessCard\nOops")
    with pytest.raises(ValueError, match="Markdown body"):
        render(":::bless BlessCopyButton value=text\nOops\n:::")


def test_extension_entrypoint():
    assert 'data-bless="BlessCard"' in markdown.markdown(
        ":::bless BlessCard\nBody\n:::", extensions=["blessing_ui"]
    )


def test_table_fallback_uses_column_order_and_plain_text():
    props = {
        "caption": "Notes & drafts",
        "columns": [
            {"key": "count", "label": "Count"},
            {"key": "title", "label": "Title"},
        ],
        "rowKey": "id",
        "rows": [{"id": "internal", "title": "<b>**literal**</b>", "count": 0}],
    }
    result = render(f":::bless BlessDataTable {json.dumps(props)}\n:::")
    fallback = result.split('data-bless-fallback="">')[1]
    assert "internal" not in fallback
    assert "<caption>Notes &amp; drafts</caption>" in fallback
    assert '<th scope="col">Count</th>' in fallback
    assert fallback.index("<td>0</td>") < fallback.index(
        "<td>&lt;b&gt;**literal**&lt;/b&gt;</td>"
    )


def test_expanded_manifest_and_rich_table_cells():
    table_props = {
        "columns": [{"key": "name", "label": "Name"}, {"key": "state", "label": "State"}],
        "rowKey": "id",
        "rows": [
            {
                "id": "1",
                "name": {"label": "Chapter One", "href": "/ch-1/"},
                "state": {"badge": "LIVE", "color": "success"},
            }
        ],
    }
    html = render(
        f":::bless BlessDataTable {json.dumps(table_props)}\n:::\n\n"
        ':::bless BlessBreadcrumb {"items":[{"label":"Home","href":"/"},{"label":"Guide"}]}\n:::\n\n'
        ':::bless BlessCollapsible title="Details"\nInner **markdown**.\n:::\n'
    )
    assert "<td>Chapter One</td>" in html
    assert "<td>LIVE</td>" in html
    assert 'data-bless="BlessBreadcrumb"' in html
    assert 'data-bless="BlessCollapsible"' in html
    assert "<strong>markdown</strong>" in html
    desc_html = render(
        ':::bless BlessDescriptions {"columns":2,"items":[{"label":"Owner","value":"Core"}]}\n:::\n\n'
        ':::bless BlessFeatureGrid {"columns":3,"features":[{"title":"Fast","text":"Loads quickly"}]}\n:::\n'
    )
    assert 'data-bless="BlessDescriptions"' in desc_html
    assert 'data-bless="BlessFeatureGrid"' in desc_html
