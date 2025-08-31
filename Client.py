import asyncio
import websockets
import json

async def reader(websocket):
    try:
        
        async for msg_json in websocket:
            try:
                msg = json.loads(msg_json)
                content = msg.get("content", "")
                print("AI:", content, flush=True)  # \r to overwrite prompt
                if msg.get("finish") == "yes":
                    print("\n", end="")
            except json.JSONDecodeError:
                # ignore control frames or non-JSON
                continue
    except websockets.ConnectionClosed:
        print("\n--- Connection closed ---")

async def writer(websocket):
    loop = asyncio.get_running_loop()
    while True:
        # Run blocking input() in a thread so it doesn't block the event loop
        user_input = await loop.run_in_executor(None, input, "You: ")
        print(user_input)
        if user_input.lower() == "quit":
            print("Exiting chat...")
            await websocket.close()
            return
        await websocket.send(user_input)

async def chat():
    uri = "ws://127.0.0.1:8000/ws"
    while True:
        try:
            async with websockets.connect(
                uri,
                ping_interval=20,
                ping_timeout=10,
                close_timeout=30,
            ) as websocket:
                print("Connected ✅")
                await asyncio.gather(reader(websocket), writer(websocket))
        except websockets.ConnectionClosedError:
            print("\n--- Lost connection, retrying in 5s ---\n")
            await asyncio.sleep(5)

asyncio.run(chat())

