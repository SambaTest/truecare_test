import urllib.request
import re

try:
    with urllib.request.urlopen('http://127.0.0.1:8000/') as response:
        html = response.read().decode('utf-8')
        title_match = re.search('<title>(.*?)</title>', html, re.IGNORECASE)
        if title_match:
            print(f"Page Title: {title_match.group(1)}")
        else:
            print("No title tag found")
            
        if "Kapil Chits" in html or "Chit Plans" in html:
            print("Content Verification: SUCCESS - Chits content found")
        elif "CrawlUp TrueCare" in html:
            print("Content Verification: FAILED - Still showing old Home page")
        else:
            print("Content Verification: UNKNOWN Content")
except Exception as e:
    print(f"Error: {e}")
