from flask import Flask, request, jsonify
from flask_cors import CORS
from db import get_connection

app = Flask(__name__)
CORS(app)


@app.route("/")
def home():
    return "Weather Dashboard Backend Running!"


@app.route("/search", methods=["POST"])
def save_search():
    try:
        data = request.get_json()
        city = data["city"]

        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute(
            "INSERT INTO weather_searches (city_name) VALUES (%s)",
            (city,)
        )

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "City saved successfully!"
        }), 201

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500


@app.route("/history", methods=["GET"])
def get_history():

    try:

        conn = get_connection()

        cursor = conn.cursor(dictionary=True)

        cursor.execute("""

            SELECT *

            FROM weather_searches

            ORDER BY searched_at DESC

        """)

        history = cursor.fetchall()

        cursor.close()

        conn.close()

        return jsonify(history)

    except Exception as e:

        return jsonify({

            "error": str(e)

        }), 500


@app.route("/history/<int:id>", methods=["PUT"])
def update_city(id):

    try:

        data = request.get_json()

        city = data["city"]

        conn = get_connection()

        cursor = conn.cursor()

        cursor.execute(

            """

            UPDATE weather_searches

            SET city_name=%s

            WHERE id=%s

            """,

            (city, id)

        )

        conn.commit()

        cursor.close()

        conn.close()

        return jsonify({

            "message": "City updated successfully."

        })

    except Exception as e:

        return jsonify({

            "error": str(e)

        }), 500


@app.route("/history/<int:id>", methods=["DELETE"])
def delete_city(id):

    try:

        conn = get_connection()

        cursor = conn.cursor()

        cursor.execute(

            """

            DELETE FROM weather_searches

            WHERE id=%s

            """,

            (id,)

        )

        conn.commit()

        cursor.close()

        conn.close()

        return jsonify({

            "message": "City deleted successfully."

        })

    except Exception as e:

        return jsonify({

            "error": str(e)

        }), 500


if __name__ == "__main__":
    app.run(debug=True)