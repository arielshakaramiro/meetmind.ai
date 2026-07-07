"""
Test script untuk verify MeetMind app
Simulasi user flow tanpa perlu API key aktual
"""
import sys
import os

# Colors for output
GREEN = "\033[92m"
RED = "\033[91m"
YELLOW = "\033[93m"
RESET = "\033[0m"

def test_project(project_name, test_func):
    """Test wrapper dengan colored output"""
    print(f"\n{'='*60}")
    print(f"Testing: {project_name}")
    print(f"{'='*60}")
    try:
        test_func()
        print(f"{GREEN}✅ {project_name} - PASSED{RESET}")
        return True
    except Exception as e:
        print(f"{RED}❌ {project_name} - FAILED{RESET}")
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        return False


def test_meetmind():
    """Test MeetMind imports and models"""
    # Menyesuaikan dengan struktur MeetMind yang sekarang terintegrasi ke backend
    sys.path.insert(0, './backend')

    from app.schemas.meetmind import ActionItem, Decision
    from app.services.meetmind_service import validate_transcript

    # Test validation
    is_valid, msg = validate_transcript("")
    assert not is_valid

    is_valid, msg = validate_transcript("test " * 100)
    assert is_valid

    # Test Pydantic model
    action = ActionItem(person="John", task="Test task", deadline="Tomorrow", priority="tinggi")
    assert action.person == "John"

    print("  ✓ All imports successful")
    print("  ✓ Validation works")
    print("  ✓ Pydantic models work")


# Run all tests
if __name__ == "__main__":
    print(f"\n{YELLOW}{'='*60}")
    print("TESTING MEETMIND APP")
    print(f"{'='*60}{RESET}\n")

    results = []

    results.append(("MeetMind", test_project("MeetMind", test_meetmind)))

    # Summary
    print(f"\n{YELLOW}{'='*60}")
    print("TEST SUMMARY")
    print(f"{'='*60}{RESET}\n")

    passed = sum(1 for _, result in results if result)
    total = len(results)

    for name, result in results:
        status = f"{GREEN}✅ PASSED{RESET}" if result else f"{RED}❌ FAILED{RESET}"
        print(f"{name:20s} {status}")

    print(f"\n{YELLOW}Result: {passed}/{total} apps passed{RESET}")

    if passed == total:
        print(f"{GREEN}🎉 ALL APPS WORKING!{RESET}\n")
    else:
        print(f"{RED}⚠️  Some apps need fixes{RESET}\n")