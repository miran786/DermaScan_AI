import requests
import time

def test_feedback():
    url = "http://127.0.0.1:8000/feedback/"
    
    # Create a dummy image
    from PIL import Image
    img = Image.new('RGB', (128, 128), color = 'red')
    img.save('test_feedback.jpg')
    
    files = {'file': open('test_feedback.jpg', 'rb')}
    data = {'label': 'melanoma'}
    
    print("Sending feedback request...")
    try:
        response = requests.post(url, files=files, data=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Request failed: {e}")

if __name__ == "__main__":
    # Wait for server to start
    time.sleep(5) 
    test_feedback()
