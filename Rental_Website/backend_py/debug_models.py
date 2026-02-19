try:
    from models import User, Property, Floor, Room, Tenant, Payment, Bill, Expense, Complaint, Notice, Setting
    print("Models imported successfully")
except Exception as e:
    print(f"Error importing models: {e}")
    import traceback
    traceback.print_exc()
