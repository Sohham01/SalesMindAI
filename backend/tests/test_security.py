"""Unit tests for password hashing and JWT token lifecycle."""

import importlib
import os

import pytest


@pytest.fixture
def security_mod(monkeypatch):
    monkeypatch.setenv("SECRET_KEY", "unit-test-secret-key-at-least-32-bytes-long")
    import app.security as sec

    return importlib.reload(sec)


def test_password_hash_and_verify(security_mod):
    hashed = security_mod.hash_password("Demo1234!")
    assert hashed != "Demo1234!"
    assert security_mod.verify_password("Demo1234!", hashed) is True
    assert security_mod.verify_password("wrong-password", hashed) is False


def test_access_and_refresh_tokens_roundtrip(security_mod):
    access = security_mod.create_access_token({"sub": "demo", "user_id": 7})
    refresh = security_mod.create_refresh_token({"sub": "demo", "user_id": 7})

    decoded_access = security_mod.decode_token(access)
    decoded_refresh = security_mod.decode_token(refresh)

    assert decoded_access["sub"] == "demo"
    assert decoded_access["type"] == "access"
    assert decoded_refresh["type"] == "refresh"
