from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import csv

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload-csv")
async def upload_csv(file: UploadFile = File(...)):
    # Read file
    content = await file.read()
    text = content.decode('utf-8').splitlines()
    #parse
    reader = csv.DictReader(text)

    rows=[]
    for row in reader:
        rows.append({
            "date": row.get("Created On", ""),
            "time": row.get("Created Time", ""),
            "first_name": row.get("First Name", ""),
            "last_name": row.get("Last Name", ""),
            "amount": row.get("Amount", ""),
            "fund": row.get("Fund Name", ""),
            "batch": row.get("Batch ID", ""),
            "email": row.get("Email", ""),
        })
        if len(rows) >= 100:
            break
    return {"rows": rows}