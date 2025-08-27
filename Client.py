import asyncio
import websockets
import json
async def chat():
    uri = "ws://127.0.0.1:8000/ws"
    async with websockets.connect(uri) as websocket:
        print("Connected to Resume Builder Chatbot ✅")
        print("Type 'quit' to exit.\n")

        while True:
            # Get user input
            user_input = input("You: ")
            if user_input.lower() == "quit":
                print("Exiting chat...")
                break

            # Send message to server
            await websocket.send(user_input)
            print("AI: ", end="", flush=True)

            # Stream reply until server closes this turn
            try:
                while True:
                    
                    msg_json = await websocket.recv()  # receives JSON string
                    msg = json.loads(msg_json) 
                    content = msg.get("content", "")
                    print(content, end="", flush=True)
                    if msg.get("finish")=="yes":
                        print("Next Message")
                        break
                    # print(msg, end="\n", flush=True)
                    

                    
            except websockets.exceptions.ConnectionClosedOK:
                print("\n--- End of response ---\n")
                # Reconnect for next turn
                async with websockets.connect(uri) as websocket:
                    continue

asyncio.run(chat())
