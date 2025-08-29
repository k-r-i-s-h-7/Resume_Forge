import asyncio
import websockets
import json
async def chat():
    uri = "ws://127.0.0.1:8000/ws"
    max_retries = 5
    retry_count = 0
    
    while retry_count < max_retries:
        try:
            async with websockets.connect(
                uri,
                ping_interval=20,
                ping_timeout=10,
                close_timeout=10
            ) as websocket:
                print("Connected to Resume Builder Chatbot ✅")
                print("Type 'quit' to exit.\n")
                retry_count = 0  
                
                while True:
                    try:
                        user_input = input("You: ")
                        if user_input.lower() == "quit":
                            print("Exiting chat...")
                            return
                        await websocket.send(user_input)
                        print("AI: ", end="", flush=True)
                        while True:
                            try:                                
                                msg_json = await asyncio.wait_for(
                                    websocket.recv(), 
                                    timeout=30.0
                                )
                                msg = json.loads(msg_json)                                
                                content = msg.get("content", "")
                                print(content, end="", flush=True)
                                
                                if msg.get("finish") == "yes":
                                    print("\n")
                                    break
                                    
                            except asyncio.TimeoutError:
                                print("\n--- Response timeout ---\n")
                                break
                            except json.JSONDecodeError:
                                # Handle non-JSON messages (like pong frames)
                                continue
                                
                    except websockets.exceptions.ConnectionClosed:
                        print("\n--- Connection lost, attempting to reconnect ---\n")
                        raise  
                    except Exception as e:
                        print(f"\n--- Error: {e} ---\n")
                        
        except websockets.exceptions.ConnectionClosedError:
            retry_count += 1
            if retry_count < max_retries:
                print(f"Reconnection attempt {retry_count}/{max_retries}...")
                await asyncio.sleep(8 ** retry_count)  # Exponential backoff
            else:
                print("Max reconnection attempts reached. Exiting.")
                break
        except Exception as e:
            print(f"Connection failed: {e}")
            retry_count += 1
            if retry_count < max_retries:
                print(f"Retry attempt {retry_count}/{max_retries}...")
                await asyncio.sleep(2)
            else:
                break
asyncio.run(chat())


