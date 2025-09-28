# Cartesia (Very bad here):-
"""
        # client = Cartesia(
        #     api_key=os.getenv("CARTESIA_API_KEY"),
        # )
        # t5 = time.perf_counter()
        # try:
        #     audio_bytes = b"".join(client.tts.bytes(
        #         model_id="sonic-2",
        #         transcript=text,
        #         voice={
        #             "mode": "id",
        #             "id": "694f9389-aac1-45b6-b726-9d9369183238",
        #         },
        #         language="en",
        #         output_format={
        #             "container": "mp3",
        #             "sample_rate": 44100,
                    
        #         },
        #     ))
        
        # except Exception as e:
        #     print(f"Error: {str(e)}")
        #     return {"text": "Error occurred", "audio": audio_data}
"""
# OPTION 1:-  DeepGram

# First install the SDK: pip install deepgram-sdk


# Add to your imports at the top of the file
# from deepgram import DeepgramClient, PrerecordedOptions, FileSource
'''
async def transcribe_with_deepgram(audio_data):
    """Deepgram SDK - typically 150-300ms"""
    try:
        DEEPGRAM_API_KEY = "3c9089db4f3363b3e4565533bc0de299f71f1b14"
        
        if not DEEPGRAM_API_KEY:
            print("DEEPGRAM_API_KEY not found")
            return ""
        
        # Initialize the Deepgram client
        deepgram = DeepgramClient(DEEPGRAM_API_KEY)
        
        # Configure options for fastest processing
        options = PrerecordedOptions(
            model="nova-2",           # Fastest model
            language="en-US",
            smart_format=True,
                       # Disable speaker detection for speed
        )
        
        # Create file source from audio bytes
        try:
            audio_data= io.BytesIO(audio_data)
            audio_data.name = "audio.wav"
            file_source = {"buffer":audio_data}
        except Exception as e:
            print("ERROR in payload part")
            print(f"Error is:{str(e)}")
        
        # Transcribe the audio
        response = deepgram.listen.prerecorded.v("1").transcribe_file(file_source, options)
        print(response.to_json(indent=4))
        
        # Extract transcript
        # if response.results and response.results.channels:
        #     transcript = response.results.channels[0].alternatives[0].transcript
        #     return transcript.strip()
        # else:
        #     print("No transcript found in Deepgram response")
        #     return ""
        return ""
            
    except Exception as e:
        print(f"Deepgram SDK error: {str(e)}")
        return ""
'''

# OPTION 2:- Google Cloud STT

'''
async def transcribe_with_google_streaming(audio_data):
    """Google Cloud Speech - 200-500ms for streaming"""
    client = speech.SpeechClient()
    
    config = speech.RecognitionConfig(
        encoding=speech.RecognitionConfig.AudioEncoding.LINEAR16,
        sample_rate_hertz=16000,
        language_code="en-US",
        model="latest_short",  # Optimized for short audio
        use_enhanced=True
    )
    
    audio = speech.RecognitionAudio(content=audio_data)
    response = client.recognize(config=config, audio=audio)
    
    if response.results:
        return response.results[0].alternatives[0].transcript
    return ""
'''
# OPTION 3:- Assembly AI
"""
import assemblyai as aai

async def transcribe_with_assemblyai(audio_data):

    aai.settings.api_key = os.getenv("ASSEMBLYAI_API_KEY")
    
    transcriber = aai.Transcriber(config=aai.TranscriptionConfig(
        language_code="en",
        speech_model=aai.SpeechModel.best  # or nano for fastest
    ))
    
    # For real-time, you'd use their streaming API
    # This is for uploaded audio
    audio_file = io.BytesIO(audio_data)
    transcript = transcriber.transcribe(audio_file)
    return transcript.text

"""
# OPTION 4: Azure Speech Services
"""
        deepgram = DeepgramClient(api_key=DEEPGRAM_API_KEY)

        
        payload: FileSource = {
            "buffer": audio_data,
        }

        #STEP 2: Configure Deepgram options for audio analysis
        options = PrerecordedOptions(
            model="nova-3",
            smart_format=True,
        )

        # STEP 3: Call the transcribe_file method with the text payload and options
        response = deepgram.listen.rest.v("1").transcribe_file(payload, options)

        # STEP 4: Print the response
        print(response.to_json(indent=4))
        text = response["results"]["channels"][0]["alternatives"][0]["transcript"]
    """
        
'''
        # Google Cloud STT
        '''
        
        # config = speech.RecognitionConfig(
        #     # encoding=speech.RecognitionConfig.AudioEncoding.LINEAR16,  # or WEBM_OPUS if using new API
        #     # sample_rate_hertz=16000,
        #     language_code="en-US"
        # )
        # audio = speech.RecognitionAudio(content=audio_data)
        # transcribed_text = client.recognize(config=config,audio=audio)
        # text = transcribed_text.results[0].alternatives[0].transcript
"""
        # OpenAI
        # transcribed_text = await transcribe_with_deepgram(audio_data) # Deepgram
        
        transcription = openai_client.audio.transcriptions.transcribe(  # OpenAI
            model="gpt-4o-transcribe",
            file=audio_file

        )
        transcribed_text = transcription.text"""
        
'''
        # Assembly AI
        transcriber = aai.Transcriber()
        transcribed_text = transcriber.transcribe(audio_file)  
        '''

""" Murf
        tts_res = murf_client.text_to_speech.stream(
            text=response_text,
            voice_id="en-IN-aarav",
            format="MP3"
        )
        
        count=0
        async for chunk in tts_res:
              # take the actual bytes
            audio_buffer.write(chunk)
            if count==0:
                t_ = time.perf_counter()
                print(f"[TIME]: First chunk Arrived in {t_-t5}")
                count+=1
        """