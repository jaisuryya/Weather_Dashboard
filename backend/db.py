import mysql.connector

def get_connection():
    connection = mysql.connector.connect(
        host="localhost",
        user="root",
        password="jai@2106",      # We'll update this in the next step
        database="weather_dashboard"
    )
    return connection