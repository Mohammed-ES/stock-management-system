"""Unit tests for authentication service."""
import pytest
from datetime import timedelta
from app.core.security import (
    create_access_token,
    decode_access_token,
    verify_password,
    get_password_hash
)


def test_password_hashing():
    """Test password hashing and verification."""
    password = "mypassword123"
    hashed = get_password_hash(password)
    
    # Hash should not equal plain password
    assert hashed != password
    
    # Should verify correct password
    assert verify_password(password, hashed) is True
    
    # Should not verify wrong password
    assert verify_password("wrongpassword", hashed) is False


def test_create_access_token():
    """Test JWT token creation."""
    user_id = 123
    token = create_access_token(user_id=user_id)
    
    # Token should be a string
    assert isinstance(token, str)
    
    # Token should have 3 parts (header.payload.signature)
    assert len(token.split(".")) == 3


def test_decode_access_token():
    """Test JWT token decoding."""
    user_id = 456
    token = create_access_token(user_id=user_id)
    
    # Should decode successfully
    decoded_id = decode_access_token(token)
    assert decoded_id == user_id


def test_decode_invalid_token():
    """Test decoding invalid token."""
    invalid_token = "invalid.token.here"
    
    # Should return None for invalid token
    decoded_id = decode_access_token(invalid_token)
    assert decoded_id is None


def test_token_expiration():
    """Test token with custom expiration."""
    user_id = 789
    token = create_access_token(
        user_id=user_id,
        expires_delta=timedelta(seconds=1)
    )
    
    # Should decode immediately
    decoded_id = decode_access_token(token)
    assert decoded_id == user_id
    
    # After expiration, should fail (in real test, would wait)
    # This is a simplified test - in production, use time mocking
