# Coin Circuit · Python
# SPEED, POINTS 또는 충돌 규칙을 수정하세요.
import math, json
SPEED = 180
POINTS = 10
sprite = ""
rng_state = 0
pointer = {}
def set_seed(seed):
    global rng_state
    rng_state = int(seed) & 0xffffffff
def game_random():
    global rng_state
    rng_state = (rng_state * 1664525 + 1013904223) & 0xffffffff
    return rng_state / 4294967296
def on_input(value):
    global pointer
    pointer = json.loads(value).get("mouse", {})
walls = [[160,80,32,160], [320,224,32,144], [448,64,32,128]]
def reset():
    global x, y, score, hp, coins
    x, y, score, hp = 48, 48, 0, 3
    coins = [[112,48],[256,96],[400,208],[528,320],[240,336]]
    if rng_state:
        coins = [[a, b + int(game_random()*17)-8] for a,b in coins]
    return snapshot()
def snapshot():
    return json.dumps(dict(v=1,type="state",player=dict(x=x,y=y),
        score=score,hp=hp,coins=coins,walls=walls,speed=SPEED,sprite=sprite,rng=rng_state))
def step(dx, dy, dt):
    global x, y, hp, score, coins
    if hp <= 0 or not coins:
        return snapshot()
    if pointer.get("down") and not dx and not dy and math.hypot(pointer["x"]-x,pointer["y"]-y)>8:
        dx,dy=pointer["x"]-x,pointer["y"]-y
    n = math.hypot(dx,dy) or 1
    nx = max(12,min(564,x+dx/n*SPEED*dt))
    ny = max(12,min(372,y+dy/n*SPEED*dt))
    if any(nx+10>a and nx-10<a+w and ny+10>b and ny-10<b+h for a,b,w,h in walls):
        hp -= 1
        x, y = 48, 48
    else:
        x, y = nx, ny
    remaining = []
    for a,b in coins:
        if math.hypot(x-a,y-b) < 22:
            score += POINTS
        else:
            remaining.append([a,b])
    coins = remaining
    return snapshot()

def restore(value):
    global x,y,score,hp,SPEED,coins,walls,sprite,rng_state
    s=json.loads(value) if isinstance(value,str) else value
    rng_state=s.get("rng",0)
    sprite=s.get("sprite","")
    x,y=s["player"]["x"],s["player"]["y"]
    score,hp,SPEED=s["score"],s["hp"],s["speed"]
    coins,walls=s["coins"],s["walls"]
    return snapshot()
