import pyaudio
import wave
import requests
import io
import threading
import time

class VoiceClient:
    def __init__(self, server_url="http://localhost:8000"):
        self.server_url = server_url
        self.is_recording = False
        self.audio = pyaudio.PyAudio()
        
        # Audio configuration
        self.chunk = 1024
        self.format = pyaudio.paInt16
        self.channels = 1
        self.rate = 44100
        self.record_seconds = 5  # Record in 3-second chunks
        self.session_id = "sess_1"
    def record_audio(self):
        """Record audio from microphone"""
        stream = self.audio.open(
            format=self.format,
            channels=self.channels,
            rate=self.rate,
            input=True,
            frames_per_buffer=self.chunk
        )
        
        print("Recording...")
        frames = []
        
        for _ in range(0, int(self.rate / self.chunk * self.record_seconds)):
            data = stream.read(self.chunk)
            frames.append(data)
        
        stream.stop_stream()
        stream.close()
        
        # Convert to wav format in memory
        wav_buffer = io.BytesIO()
        with wave.open(wav_buffer, 'wb') as wf:
            wf.setnchannels(self.channels)
            wf.setsampwidth(self.audio.get_sample_size(self.format))
            wf.setframerate(self.rate)
            wf.writeframes(b''.join(frames))
        
        wav_buffer.seek(0)
        return wav_buffer.getvalue()
    
    def send_audio_to_server(self, audio_data):
        """Send audio data to server and receive response"""
        try:
            files = {'audio': ('audio.wav', audio_data, 'audio/wav')}
            response = requests.post(f"{self.server_url}/process_audio", files=files)
            
            if response.status_code == 200:
                return response.content
            else:
                print(f"Server error: {response.status_code}")
                return None
        except Exception as e:
            print(f"Error sending audio: {e}")
            return None
    def delete_session(self):
        """Tell backend to delete this session"""
        try:
            response = requests.post(f"{self.server_url}/delete_session", json={"session_id": self.session_id})
            if response.status_code == 200:
                print(f"Session {self.session_id} deleted successfully.")
            else:
                print(f"Failed to delete session: {response.status_code}")
        except Exception as e:
            print(f"Error deleting session: {e}")


    def play_audio(self, audio_data):
        """Play audio data"""
        try:
            # Load audio data
            wav_buffer = io.BytesIO(audio_data)
            with wave.open(wav_buffer, 'rb') as wf:
                # Open audio stream for playback
                stream = self.audio.open(
                    format=self.audio.get_format_from_width(wf.getsampwidth()),
                    channels=wf.getnchannels(),
                    rate=wf.getframerate(),
                    output=True
                )
                
                print("Playing audio...")
                
                # Read and play audio in chunks
                chunk_size = 1024
                data = wf.readframes(chunk_size)
                while data:
                    stream.write(data)
                    data = wf.readframes(chunk_size)
                
                stream.stop_stream()
                stream.close()
                
        except Exception as e:
            print(f"Error playing audio: {e}")
    
    def start_voice_chat(self):
        """Main voice chat loop"""
        print("Voice chat started. Press Ctrl+C to stop.")
        
        try:
            while True:
                # Record audio
                audio_data = self.record_audio()
                
                # Send to server and get response
                response_audio = self.send_audio_to_server(audio_data)
                
                if response_audio:
                    # Play the response
                    self.play_audio(response_audio)
                
                # Small delay before next recording
                time.sleep(7)
                
        except KeyboardInterrupt:
            print("\nStopping voice chat...")
        finally:
            self.delete_session()
            self.audio.terminate()

if __name__ == "__main__":
    client = VoiceClient()
    client.start_voice_chat()