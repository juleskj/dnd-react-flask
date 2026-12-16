import os
import smtplib
from dotenv import load_dotenv
from pathlib import Path

env = os.getenv("FLASK_ENV", "dev")
env_path = Path(__file__).resolve().parent / f".env-{env}"
load_dotenv(env_path)

email = os.getenv("EMAIL_ADDRESS")
password = os.getenv("EMAIL_PASSWORD")

print("Email configured:", bool(email))
print("Password configured:", bool(password))

try:
    with smtplib.SMTP("smtp.gmail.com", 587, timeout=30) as server:

        server.set_debuglevel(1)

        print("Initial connection established")

        server.ehlo()
        server.starttls()
        server.ehlo()

        print("TLS connection established")

        server.login(email, password)
        print("Gmail authentication successful")

        server.sendmail(
            email, "katrinebangnielsen@live.dk", "Subject: SMTP test\n\nTest email"
        )

        print("Email sent successfully")

except Exception as e:
    print(type(e).__name__, str(e))
