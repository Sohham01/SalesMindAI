import io
from fastapi import APIRouter, Depends, HTTPException, Query, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import pandas as pd

from app.database.database import get_db
from app.dependencies import get_current_user
from app.models.customer import Customer
from app.models.user import User
from app.models.activity_log import ActivityLog

router = APIRouter(prefix="/customers", tags=["ImportExport"])

REQUIRED_COLUMNS = ["name", "email"]
OPTIONAL_COLUMNS = ["company", "phone", "city", "industry", "source", "priority", "lead_status", "revenue"]
ALL_COLUMNS = REQUIRED_COLUMNS + OPTIONAL_COLUMNS

VALID_STAGES = ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"]
VALID_PRIORITIES = ["Low", "Medium", "High"]


def get_user_customers(db: Session, current_user: User):
    return db.query(Customer).filter(Customer.user_id == current_user.id).all()


def validate_row(row, row_index, existing_emails):
    errors = []
    warnings = []

    name = str(row.get("name", "")).strip()
    email = str(row.get("email", "")).strip()
    stage = str(row.get("lead_status", "")).strip()
    priority = str(row.get("priority", "")).strip()

    if not name:
        errors.append("Name is required")
    if not email:
        errors.append("Email is required")
    elif "@" not in email:
        errors.append("Invalid email format")
    elif email in existing_emails:
        warnings.append("Duplicate email")

    if stage and stage not in VALID_STAGES:
        errors.append(f"Invalid stage: {stage}")
    if priority and priority not in VALID_PRIORITIES:
        errors.append(f"Invalid priority: {priority}")

    try:
        revenue = float(row.get("revenue", 0))
        if revenue < 0:
            errors.append("Revenue cannot be negative")
    except (ValueError, TypeError):
        errors.append("Invalid revenue value")

    return {
        "row": row_index + 1,
        "data": row.to_dict(),
        "errors": errors,
        "warnings": warnings,
        "valid": len(errors) == 0,
    }


@router.post("/import")
def import_customers_preview(
    file: bytes,
    filename: str = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not filename:
        raise HTTPException(status_code=400, detail="Filename is required")

    try:
        if filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(file))
        elif filename.endswith((".xlsx", ".xls")):
            df = pd.read_excel(io.BytesIO(file))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Use CSV or XLSX.")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read file: {str(e)}")

    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

    missing_required = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing_required:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required columns: {', '.join(missing_required)}. Required: {', '.join(REQUIRED_COLUMNS)}"
        )

    existing_customers = get_user_customers(db, current_user)
    existing_emails = {c.email.lower() for c in existing_customers}

    preview_rows = []
    validation_results = []

    for idx, row in df.iterrows():
        result = validate_row(row, idx, existing_emails)
        validation_results.append(result)
        if len(preview_rows) < 10:
            preview_rows.append(result["data"])

    valid_count = sum(1 for r in validation_results if r["valid"])
    invalid_count = len(validation_results) - valid_count
    duplicates = sum(1 for r in validation_results if any("Duplicate" in w for w in r["warnings"]))

    return {
        "preview": preview_rows,
        "total_rows": len(df),
        "valid_count": valid_count,
        "invalid_count": invalid_count,
        "duplicates": duplicates,
        "validation_results": validation_results,
        "columns_found": list(df.columns),
    }


@router.post("/import/confirm")
def import_customers_confirm(
    import_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    validation_results = import_data.get("validation_results", [])
    if not validation_results:
        raise HTTPException(status_code=400, detail="No data to import")

    valid_rows = [r for r in validation_results if r["valid"]]
    if not valid_rows:
        raise HTTPException(status_code=400, detail="No valid rows to import")

    existing_emails = {
        c.email.lower() for c in db.query(Customer).filter(Customer.user_id == current_user.id).all()
    }

    imported = 0
    skipped = 0

    for row_result in valid_rows:
        data = row_result["data"]
        email = str(data.get("email", "")).strip().lower()

        if email in existing_emails:
            skipped += 1
            continue

        customer = Customer(
            name=str(data.get("name", "")).strip(),
            email=email,
            company=str(data.get("company", "")).strip() or None,
            phone=str(data.get("phone", "")).strip() or None,
            city=str(data.get("city", "")).strip() or None,
            industry=str(data.get("industry", "")).strip() or None,
            source=str(data.get("source", "")).strip() or None,
            priority=str(data.get("priority", "")).strip() or "Medium",
            lead_status=str(data.get("lead_status", "")).strip() or "New",
            revenue=float(data.get("revenue", 0) or 0),
            user_id=current_user.id,
        )
        db.add(customer)
        existing_emails.add(email)
        imported += 1

    if imported > 0:
        db.commit()

    log_entry = ActivityLog(
        action="Customers Imported",
        details=f"Imported {imported} customers, skipped {skipped} duplicates.",
        user_id=current_user.id,
    )
    db.add(log_entry)
    db.commit()

    return {
        "imported": imported,
        "skipped": skipped,
        "invalid": len(validation_results) - len(valid_rows),
    }


@router.get("/export/csv")
def export_customers_csv(
    filter_type: str = Query("all", regex="^(all|filtered)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    customers = db.query(Customer).filter(Customer.user_id == current_user.id).all()

    data = []
    for c in customers:
        data.append({
            "name": c.name,
            "email": c.email,
            "company": c.company or "",
            "phone": c.phone or "",
            "city": c.city or "",
            "industry": c.industry or "",
            "source": c.source or "",
            "priority": c.priority or "",
            "lead_status": c.lead_status or "",
            "revenue": c.revenue or 0,
        })

    df = pd.DataFrame(data)
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    stream.seek(0)

    return Response(
        content=stream.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=customers_export.csv"},
    )


@router.get("/export/xlsx")
def export_customers_xlsx(
    filter_type: str = Query("all", regex="^(all|filtered)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    customers = db.query(Customer).filter(Customer.user_id == current_user.id).all()

    data = []
    for c in customers:
        data.append({
            "name": c.name,
            "email": c.email,
            "company": c.company or "",
            "phone": c.phone or "",
            "city": c.city or "",
            "industry": c.industry or "",
            "source": c.source or "",
            "priority": c.priority or "",
            "lead_status": c.lead_status or "",
            "revenue": c.revenue or 0,
        })

    df = pd.DataFrame(data)
    stream = io.BytesIO()
    with pd.ExcelWriter(stream, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Customers")
    stream.seek(0)

    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=customers_export.xlsx"},
    )


@router.get("/import/template")
def download_import_template():
    template_data = [
        {
            "name": "John Doe",
            "email": "john@example.com",
            "company": "Acme Corp",
            "phone": "+1234567890",
            "city": "New York",
            "industry": "Technology",
            "source": "Website",
            "priority": "High",
            "lead_status": "New",
            "revenue": 5000,
        }
    ]

    df = pd.DataFrame(template_data)
    stream = io.BytesIO()
    with pd.ExcelWriter(stream, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Template")
    stream.seek(0)

    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=customer_import_template.xlsx"},
    )
