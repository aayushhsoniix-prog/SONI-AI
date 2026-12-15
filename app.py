
import os
from flask import Flask, render_template, request, jsonify
from openai import OpenAI

app = Flask(__name__)

api_key = os.environ.get("OPENAI_API_KEY")
client = OpenAI(api_key=api_key) if api_key else None

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/chat", methods=["POST"])
def chat():
    if not client:
        return jsonify({"error": "API key is not configured."}), 500

    data = request.get_json()
    messages = data.get("messages", [])

    try:
        response = client.responses.create(
            model="gpt-5.5",
            input=messages
        )

        return jsonify({"reply": response.output_text})

    except Exception as error:
        return jsonify({"error": str(error)}), 500

if __name__ == "__main__":
    app.run(debug=True)

