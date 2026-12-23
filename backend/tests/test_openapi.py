import json

from openapi_spec_validator import validate

from export_openapi import CONTRACT, render_schema


def test_openapi_contract() -> None:
    schema = render_schema()
    validate(json.loads(schema))
    assert schema == CONTRACT.read_bytes(), "Regenerate with python export_openapi.py"
