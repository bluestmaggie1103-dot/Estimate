from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)
DB_PATH = "Database/materials.db"

def query_db(query, args=(), one=False):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(query, args)
    result = cursor.fetchall()
    conn.commit()
    conn.close()
    return (result[0] if result else None) if one else result

@app.route('/')
def index():
    return render_template('index.html')

# Get all regions
@app.route('/api/regions')
def get_regions():
    rows = query_db("SELECT id, region_name FROM regions")
    regions = [{"id": r[0], "name": r[1]} for r in rows]
    return jsonify(regions)

# Get material prices by region
@app.route('/api/prices/<int:region_id>')
def get_prices(region_id):
    query = """
    SELECT m.material_name, mp.price 
    FROM material_prices mp
    JOIN materials m ON mp.material_id = m.id
    WHERE mp.region_id = ?
    ORDER BY m.id
    """
    rows = query_db(query, (region_id,))
    prices = [{"material": r[0], "price": r[1]} for r in rows]
    return jsonify(prices)

# Get region name by ID
@app.route('/api/region/<int:region_id>')
def get_region(region_id):
    row = query_db("SELECT region_name FROM regions WHERE id = ?", (region_id,), one=True)
    return jsonify({"name": row[0] if row else "Unknown"})

if __name__ == "__main__":
    app.run(debug=True)