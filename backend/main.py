from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import csv
import pandas as pd

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

NICKNAMES = {
    "bob": "robert",
    "bobby": "robert",
    "rob": "robert",
    "robby": "robert",
    "liz": "elizabeth",
    "beth": "elizabeth",
    "lizzy": "elizabeth",
    "mike": "michael",
    "mikey": "michael",
    "tony": "anthony",
    "tonio": "anthony",
    "joe": "joseph",
    "joey": "joseph",
    "pepe": "joseph",
    "johnny": "john",
    "jon": "john",
}

app.state.roster = []

def cheap_distance(a, b):
    if abs(len(a) - len(b)) > 1:
        return 99
    mismatches = sum(1 for x, y in zip(a, b) if x != y)
    return mismatches

def match_name(first, last, email=None):
    roster = app.state.roster

    first = (first or "").strip().lower()
    last = (last or "").strip().lower()
    email = (email or "").strip().lower()

    debug_attempts = []

    # Apply nickname normalization
    first_norm = NICKNAMES.get(first, first)

    best_match = None
    best_confidence = 0.0

    for member in roster:
        mf = member["first_name"].lower().strip()
        ml = member["last_name"].lower().strip()
        mem_email = member.get("email", "").lower().strip()
        
        score = 0.0

        # 1. Exact match
        if mf == first_norm and ml == last:
            score = 1.0
            debug_attempts.append({"member": member, "score": score})
            return {"member": member, "confidence": 1.0, "debug": debug_attempts}

        # 2. Nickname match
        if mf == first_norm and ml == last:
            score = 0.95
            debug_attempts.append({"member": member, "score": score})
            return {"member": member, "confidence": 0.95, "debug": debug_attempts}

        # 3. Initials match
        if first_norm[0] == mf[0] and last == ml:
            score = 0.85
            if best_confidence < 0.85:
                best_match = member
                best_confidence = 0.85

        # 4. Cheap typo match
        if cheap_distance(first_norm, mf) <= 1 and last == ml:
            score = 0.75
            if best_confidence < 0.75:
                best_match = member
                best_confidence = 0.75

        # 5. Email match (last resort)
        if email and mem_email and email.lower().strip() == mem_email:
            score = 0.99
            if best_confidence < 0.99:
                best_match = member
                best_confidence = 0.99

        if score >= 0.5:
            #print(member, score)
            debug_attempts.append({"member": member, "score": score})
        debug_attempts.append({"member": member, "score": score})

    if best_match and best_confidence >= 0.75:
        return {"member": best_match, "confidence": best_confidence, "debug": debug_attempts}
    return {
        "member": None,
        "confidence": 0.0,
        "debug": debug_attempts
    }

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

@app.post("/upload-roster")
async def upload_roster(file: UploadFile = File(...)):
    if file.filename.endswith(".xlsx"):
        df = pd.read_excel(file.file)
    else:
        try:
            df = pd.read_csv(file.file, encoding="utf-8")
        except UnicodeDecodeError:
            df = pd.read_csv(file.file, encoding="latin1")

    df = df.rename(columns={
        "First Name": "first_name",
        "Last Name": "last_name",
        "Email": "email",
        "Region": "region",
        "Family ID": "family_id"
    })
    df["first_name"] = df["first_name"].str.strip().str.lower()
    df["last_name"] = df["last_name"].str.strip().str.lower()

    if "email" in df.columns:
        df["email"] = df["email"].astype(str).str.strip().str.lower()
    else:
        df["email"] = ""

    df["region"] = df["region"].str.strip().str.lower()

    if "family_id" in df.columns:
        df["family_id"] = df["family_id"].astype(str).str.strip()
    else:
        df["family_id"] = None

    # Convert empty strings to None
    df["family_id"] = df["family_id"].replace(["", "nan", "NaN", "None"], None)

    # Assign unique family IDs to singles
    df["family_id"] = df["family_id"].where(
        df["family_id"].notna(),
        [f"single-{i}" for i in df.index]
    )
    app.state.roster = df.to_dict(orient="records")
    return {"rows": len(app.state.roster)}

@app.post("/upload-contributions")
async def upload_contributions(file: UploadFile = File(...)):
    df = pd.read_excel(file.file) if file.filename.endswith(".xlsx") else pd.read_csv(file.file)
    df = df.rename(columns={
        "First Name": "first_name",
        "Last Name": "last_name",
        "Email": "email",
        "Amount": "amount",
        "Created On": "date",
        "Fund Name": "fund_name"
    })
    # Normalize names
    df["first_name"] = df["first_name"].str.strip().str.lower()
    df["last_name"] = df["last_name"].str.strip().str.lower()
    df["email"] = df["email"].astype(str).str.strip().str.lower()
    df["email"] = df["email"].replace("nan", "")
    df["fund_name"] = df["fund_name"].astype(str).str.strip().str.lower()
    df = df[df["fund_name"] == "weekly contribution"]

    results = []

    # Loop through each contribution row
    for _, row in df.iterrows():

        # Match against roster
        match = match_name(row["first_name"], row["last_name"], email=row.get("email"))

        # Append result
        results.append({
            "raw_name": f"{row['first_name']} {row['last_name']}",
            "matched_member": match["member"],
            "confidence": match["confidence"],
            "debug": match["debug"],
            "amount": row["amount"],
            "date": row["date"]
        })
        #print("CONF:", match["confidence"], "MEM:", match["member"])
        #unmatched = [r for r in results if r["matched_member"] is None]
    matched_ids = {
        r["matched_member"]["email"].lower().strip()
        for r in results
        if r["matched_member"] is not None
    }
    families_given = [
        r["matched_member"]["family_id"]
        for r in results
        if r["matched_member"] is not None
    ]
    did_not_give = [
        member for member in app.state.roster
        if member["family_id"].lower().strip() not in families_given
    ]
    for m in app.state.roster[:5]:
        print(m)
    return {"results": results,
            "unmatched_contro": [r for r in results if r["matched_member"] is None],
            "did_not_give": did_not_give
            }