from flask import Flask, request, jsonify, session, render_template
from flask_cors import CORS
from collections import deque
import sqlite3

app = Flask(__name__)

app.secret_key = "secret123"

CORS(app, supports_credentials=True)

# ---------- DATABASE ----------

def init_db():

    conn = sqlite3.connect('users.db')

    cursor = conn.cursor()

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users(

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            username TEXT UNIQUE,

            password TEXT,

            score INTEGER DEFAULT 0
        )
    ''')

    conn.commit()

    conn.close()

init_db()

# ---------- BFS ----------

def bfs(maze, start, end):

    rows = len(maze)

    cols = len(maze[0])

    visited = [[False]*cols for _ in range(rows)]

    parent = {}

    queue = deque([start])

    visited[start[0]][start[1]] = True

    while queue:

        r, c = queue.popleft()

        if (r, c) == end:

            path = []

            while (r, c) != start:

                path.append([r, c])

                r, c = parent[(r, c)]

            path.reverse()

            return path

        for dr, dc in [(-1,0),(1,0),(0,-1),(0,1)]:

            nr = r + dr
            nc = c + dc

            if(

                0 <= nr < rows and
                0 <= nc < cols and

                not visited[nr][nc] and

                maze[nr][nc] != "#"
            ):

                visited[nr][nc] = True

                parent[(nr,nc)] = (r,c)

                queue.append((nr,nc))

    return []

# ---------- HOME ----------

@app.route('/')
def home():

    return render_template("login.html")

# ---------- REGISTER PAGE ----------

@app.route('/register-page')
def register_page():

    return render_template("register.html")

# ---------- MENU PAGE ----------

@app.route('/menu')
def menu():

    if 'user' not in session:

        return render_template("login.html")

    return render_template("menu.html")

# ---------- MAZE PAGE ----------

@app.route('/maze')
def maze():

    if 'user' not in session:

        return render_template("login.html")

    return render_template("index.html")

# ---------- REGISTER ----------

@app.route('/register', methods=['POST'])
def register():

    data = request.get_json()

    username = data.get('username')
    password = data.get('password')

    if not username or not password:

        return jsonify({

            "success":False,

            "message":"Username and Password required"
        })

    try:

        conn = sqlite3.connect('users.db')

        cursor = conn.cursor()

        cursor.execute(
            '''
            INSERT INTO users
            (username,password)
            VALUES(?,?)
            ''',
            (username,password)
        )

        conn.commit()

        conn.close()

        return jsonify({

            "success":True
        })

    except sqlite3.IntegrityError:

        return jsonify({

            "success":False,

            "message":"Username already exists"
        })

# ---------- LOGIN ----------

@app.route('/login', methods=['POST'])
def login():

    data = request.get_json()

    username = data.get('username')
    password = data.get('password')

    # ---------- ADMIN LOGIN ----------

    if username == "admin" and password == "admin123":

        session['admin'] = True

        session['user'] = "admin"

        return jsonify({

            "success":True,

            "admin":True
        })

    # ---------- USER LOGIN ----------

    conn = sqlite3.connect('users.db')

    cursor = conn.cursor()

    cursor.execute(
        '''
        SELECT *
        FROM users
        WHERE username=?
        AND password=?
        ''',
        (username,password)
    )

    user = cursor.fetchone()

    conn.close()

    if user:

        session['user'] = username

        return jsonify({

            "success":True,

            "admin":False,

            "redirect":"/menu"
        })

    return jsonify({

        "success":False
    })

# ---------- UPDATE SCORE ----------

@app.route('/update-score', methods=['POST'])
def update_score():

    if 'user' not in session:

        return jsonify({

            "error":"Login required"
        }),401

    username = session['user']

    data = request.get_json()

    score = data.get('score',0)

    conn = sqlite3.connect('users.db')

    cursor = conn.cursor()

    cursor.execute(
        '''
        UPDATE users
        SET score = score + ?
        WHERE username = ?
        ''',
        (score,username)
    )

    conn.commit()

    conn.close()

    return jsonify({

        "success":True
    })

# ---------- GET SCORE ----------

@app.route('/score')
def get_score():

    if 'user' not in session:

        return jsonify({

            "error":"Login required"
        }),401

    username = session['user']

    conn = sqlite3.connect('users.db')

    cursor = conn.cursor()

    cursor.execute(
        '''
        SELECT score
        FROM users
        WHERE username=?
        ''',
        (username,)
    )

    result = cursor.fetchone()

    conn.close()

    return jsonify({

        "score":result[0]
    })

# ---------- LEADERBOARD ----------

@app.route('/leaderboard')
def leaderboard():

    if 'user' not in session and 'admin' not in session:

        return jsonify({

            "error":"Login required"
        }),401

    conn = sqlite3.connect('users.db')

    cursor = conn.cursor()

    cursor.execute(
        '''
        SELECT username,score
        FROM users
        ORDER BY score DESC
        '''
    )

    users = cursor.fetchall()

    conn.close()

    return jsonify(users)

# ---------- ADMIN PAGE ----------

@app.route('/admin')
def admin():

    if 'user' not in session and 'admin' not in session:
        return "Access Denied"

    return render_template("admin.html")

# ---------- LOGOUT ----------

@app.route('/logout', methods=['GET'])
def logout():

    session.pop('user',None)

    session.pop('admin',None)

    return jsonify({

        "success":True
    })

# ---------- SOLVE MAZE ----------

@app.route('/solve', methods=['POST'])
def solve():

    if 'user' not in session:

        return jsonify({

            "error":"Login required"
        }),401

    data = request.get_json()

    maze = data["maze"]

    start = tuple(data["start"])

    end = tuple(data["end"])

    path = bfs(
        maze,
        start,
        end
    )

    return jsonify({

        "path":path
    })

# ---------- MAIN ----------

if __name__ == "__main__":

    app.run(debug=True)