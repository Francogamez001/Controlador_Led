import time
try:
    import asyncio
except ImportError:
    import uasyncio as asyncio
    
from microdot import Microdot, send_file
from machine import Pin, PWM

led_r = PWM(Pin(25), freq=1000)
led_g = PWM(Pin(26), freq=1000)
led_b = PWM(Pin(27), freq=1000)

colores = ["#0000ff", "#ff0000", "#ffff00"]

tiempo_ciclo = 2000

indice = 0
ultimo_cambio = time.ticks_ms()

def convertir_color(hexadecimal):
    hexadecimal = hexadecimal.replace("#", "")

    if len(hexadecimal) != 6:
        raise ValueError("Color invalido")

    r = int(hexadecimal[0:2], 16)
    g = int(hexadecimal[2:4], 16)
    b = int(hexadecimal[4:6], 16)

    return r, g, b

def establecer_color(color):
    r, g, b = convertir_color(color)

    led_r.duty_u16(r * 257)
    led_g.duty_u16(g * 257)
    led_b.duty_u16(b * 257)

def actualizar_ciclo():
    global indice, ultimo_cambio

    ahora = time.ticks_ms()

    if time.ticks_diff(ahora, ultimo_cambio) >= tiempo_ciclo:
        indice = (indice + 1) % len(colores)

        establecer_color(colores[indice])

        ultimo_cambio = ahora

app = Microdot()

@app.route("/")
async def index(request):
    return send_file("index.html")

@app.route("/style.css")
async def css(request):
    return send_file("style.css")

@app.route("/script.js")
async def js(request):
    return send_file("script.js")

@app.route("/update", methods=["POST"])
async def update(request):
    #gpio_param = request.args.get("output")
    #state_param = request.args.get("state")

    datos = request.json
    colores[0] = datos["color1"]
    colores[1] = datos["color2"]
    colores[2] = datos["color3"]

    return "OK", 200, {"Content-Type": "text/plain"}

async def ciclo():
    establecer_color(colores[indice])
    while True:
        actualizar_ciclo()
        await asyncio.sleep_ms(50)

async def main():
    asyncio.create_task(ciclo())
    await app.start_server(port=80)

asyncio.run(main())
