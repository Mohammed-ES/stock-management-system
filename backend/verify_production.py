"""
Production-Ready Verification Script
Validates backend configuration and readiness
"""
import os
import sys
from pathlib import Path

# ANSI color codes
GREEN = '\033[92m'
RED = '\033[91m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'


def print_header(text):
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}{text.center(60)}{RESET}")
    print(f"{BLUE}{'='*60}{RESET}\n")


def check_item(description, condition, details=""):
    status = f"{GREEN}✓{RESET}" if condition else f"{RED}✗{RESET}"
    print(f"{status} {description}")
    if details and not condition:
        print(f"  {YELLOW}→ {details}{RESET}")
    return condition


def main():
    print_header("PRODUCTION-READY BACKEND VERIFICATION")
    
    all_checks = []
    
    # 1. File Structure
    print_header("1. FILE STRUCTURE")
    
    checks = [
        ("Dockerfile exists", Path("Dockerfile").exists(), "Run: Create Dockerfile"),
        ("docker-compose.yml exists", Path("docker-compose.yml").exists(), "Run: Create docker-compose.yml"),
        (".dockerignore exists", Path(".dockerignore").exists(), "Optional but recommended"),
        (".env exists", Path(".env").exists(), "Copy from .env.template"),
        (".env.template exists", Path(".env.template").exists(), "Template for team"),
        ("requirements.txt exists", Path("requirements.txt").exists(), "Python dependencies"),
        ("DOCKER_GUIDE.md exists", Path("DOCKER_GUIDE.md").exists(), "Deployment guide"),
    ]
    
    for desc, cond, detail in checks:
        all_checks.append(check_item(desc, cond, detail))
    
    # 2. Environment Configuration
    print_header("2. ENVIRONMENT CONFIGURATION")
    
    dotenv_installed = False
    try:
        import dotenv
        dotenv_installed = True
        dotenv.load_dotenv()
        
        secret_key = os.getenv("SECRET_KEY", "")
        database_url = os.getenv("DATABASE_URL", "")
        allowed_origins = os.getenv("ALLOWED_ORIGINS", "")
        
        checks = [
            ("python-dotenv installed", dotenv_installed, "Run: pip install python-dotenv"),
            ("SECRET_KEY is set", bool(secret_key), "Generate: python -c \"import secrets; print(secrets.token_urlsafe(32))\""),
            ("SECRET_KEY is not default", "your-secret-key-here" not in secret_key and "change-in-production" not in secret_key, "Update SECRET_KEY in .env"),
            ("SECRET_KEY is strong (32+ chars)", len(secret_key) >= 32, "Use cryptographically secure key"),
            ("DATABASE_URL is set", bool(database_url), "Set DATABASE_URL in .env"),
            ("DATABASE_URL uses PostgreSQL", "postgresql://" in database_url, "For Docker, use PostgreSQL"),
            ("ALLOWED_ORIGINS includes localhost:3000", "localhost:3000" in allowed_origins, "Frontend CORS configuration"),
        ]
        
        for desc, cond, detail in checks:
            all_checks.append(check_item(desc, cond, detail))
            
    except Exception as e:
        all_checks.append(check_item("Environment configuration accessible", False, str(e)))
    
    # 3. Application Code
    print_header("3. APPLICATION CODE")
    
    try:
        # Check if main.py has logging
        main_py = Path("app/main.py").read_text()
        security_py = Path("app/core/security.py").read_text()
        
        checks = [
            ("Logging module imported in main.py", "import logging" in main_py, "Add: import logging"),
            ("Logging configured in main.py", "logging.basicConfig" in main_py, "Add logging configuration"),
            ("Startup event defined", "@app.on_event(\"startup\")" in main_py, "Add startup event handler"),
            ("Shutdown event defined", "@app.on_event(\"shutdown\")" in main_py, "Add shutdown event handler"),
            ("No print() in security.py", "print(" not in security_py, "Replace print() with logger calls"),
            ("Logger used in security.py", "logger." in security_py, "Use logging module"),
        ]
        
        for desc, cond, detail in checks:
            all_checks.append(check_item(desc, cond, detail))
            
    except FileNotFoundError as e:
        all_checks.append(check_item(f"File accessible: {e.filename}", False, "Check project structure"))
    
    # 4. Docker Configuration
    print_header("4. DOCKER CONFIGURATION")
    
    try:
        dockerfile_content = Path("Dockerfile").read_text()
        compose_content = Path("docker-compose.yml").read_text()
        
        checks = [
            ("Dockerfile uses Python 3.12", "python:3.12" in dockerfile_content, "Update base image"),
            ("Dockerfile has non-root user", "useradd" in dockerfile_content, "Add non-root user for security"),
            ("docker-compose has db service", "db:" in compose_content, "Add PostgreSQL service"),
            ("docker-compose has backend service", "backend:" in compose_content, "Add backend service"),
            ("docker-compose has health checks", "healthcheck:" in compose_content, "Add health check configuration"),
            ("docker-compose runs migrations", "alembic upgrade head" in compose_content, "Auto-run migrations on startup"),
        ]
        
        for desc, cond, detail in checks:
            all_checks.append(check_item(desc, cond, detail))
            
    except FileNotFoundError:
        all_checks.append(check_item("Docker files exist", False, "Create Dockerfile and docker-compose.yml"))
    
    # 5. Dependencies
    print_header("5. DEPENDENCIES")
    
    try:
        requirements = Path("requirements.txt").read_text()
        
        required_packages = [
            ("fastapi", "FastAPI framework"),
            ("uvicorn", "ASGI server"),
            ("sqlalchemy", "ORM"),
            ("alembic", "Database migrations"),
            ("psycopg2-binary", "PostgreSQL driver"),
            ("pydantic", "Data validation"),
            ("python-jose", "JWT handling"),
            ("passlib", "Password hashing"),
            ("python-dotenv", "Environment variables"),
        ]
        
        for package, description in required_packages:
            all_checks.append(check_item(
                f"{package} in requirements.txt",
                package in requirements.lower(),
                f"Add {package} for {description}"
            ))
            
    except FileNotFoundError:
        all_checks.append(check_item("requirements.txt exists", False, "Create requirements.txt"))
    
    # 6. Security
    print_header("6. SECURITY CHECKS")
    
    gitignore_exists = Path(".gitignore").exists()
    checks = [
        (".gitignore exists", gitignore_exists, "Create .gitignore"),
    ]
    
    if gitignore_exists:
        gitignore = Path(".gitignore").read_text()
        checks.extend([
            (".env in .gitignore", ".env" in gitignore, "Add .env to .gitignore"),
            ("__pycache__ in .gitignore", "__pycache__" in gitignore, "Ignore Python cache"),
            ("*.db in .gitignore", "*.db" in gitignore, "Ignore database files"),
        ])
    
    for desc, cond, detail in checks:
        all_checks.append(check_item(desc, cond, detail))
    
    # Summary
    print_header("VERIFICATION SUMMARY")
    
    total = len(all_checks)
    passed = sum(all_checks)
    failed = total - passed
    percentage = (passed / total * 100) if total > 0 else 0
    
    print(f"Total Checks: {total}")
    print(f"{GREEN}Passed: {passed}{RESET}")
    if failed > 0:
        print(f"{RED}Failed: {failed}{RESET}")
    print(f"\nCompletion: {percentage:.1f}%")
    
    if percentage == 100:
        print(f"\n{GREEN}{'='*60}{RESET}")
        print(f"{GREEN}✓ BACKEND IS PRODUCTION-READY! 🎉{RESET}")
        print(f"{GREEN}{'='*60}{RESET}\n")
        print("Next steps:")
        print("1. Install Docker Desktop (if not already installed)")
        print("2. Run: docker-compose up -d")
        print("3. Test: curl http://localhost:8000/health")
        print("4. Access Swagger: http://localhost:8000/api/docs")
    elif percentage >= 80:
        print(f"\n{YELLOW}{'='*60}{RESET}")
        print(f"{YELLOW}⚠ BACKEND IS MOSTLY READY (minor fixes needed){RESET}")
        print(f"{YELLOW}{'='*60}{RESET}\n")
        print("Review the failed checks above and fix them.")
    else:
        print(f"\n{RED}{'='*60}{RESET}")
        print(f"{RED}✗ BACKEND NEEDS UPDATES{RESET}")
        print(f"{RED}{'='*60}{RESET}\n")
        print("Please address the failed checks above.")
    
    print("\nDocumentation:")
    print("- PRODUCTION_UPDATE.md - Detailed update summary")
    print("- DOCKER_GUIDE.md - Docker deployment guide")
    print("- QUICK_START.md - Quick reference")
    print("- .env.template - Environment variables reference")
    
    return 0 if percentage == 100 else 1


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        print(f"\n\n{YELLOW}Verification cancelled by user{RESET}")
        sys.exit(1)
    except Exception as e:
        print(f"\n{RED}Error: {str(e)}{RESET}")
        sys.exit(1)
