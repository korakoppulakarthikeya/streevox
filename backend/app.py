from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os

app = Flask(__name__)
CORS(app)

@app.route("/")
def home():
    return "StressVox Backend is Running!"

@app.route("/api/analyze", methods=["GET", "POST"])
def analyze():
    # Test in browser
    if request.method == "GET":
        return jsonify({
            "message": "API is working. Send a POST request with JSON data."
        })

    # Handle POST request
    data = request.get_json()

    if not data or "text" not in data:
        return jsonify({
            "error": "Please provide text in the request body."
        }), 400

    text = data["text"]

    try:
        response = requests.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": os.getenv("ANTHROPIC_API_KEY"),
                "anthropic-version": "2023-06-01",
                "content-type": "application/json"
            },
            json={
                "model": "claude-sonnet-4-20250514",
                "max_tokens": 500,
                "messages": [
                    {
                        "role": "user",
                        "content": text
                    }
                ]
            }
        )

        return jsonify(response.json())

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)