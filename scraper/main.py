import os
import tempfile
from patchright.sync_api import sync_playwright

def main():
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(user_data_dir=tempfile.mkdtemp(), headless=False, storage_state="reddit_session.json" if os.path.exists("reddit_session.json") else None);
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        page.goto("https://www.reddit.com/r/DoggyDNA/")
        input("After manually solving CAPTCHA and logging in, press Enter in the terminal to continue...")
        ctx.storage_state(path="reddit_session.json")  # Save session
        ctx.close()


        
if __name__ == "__main__":
    main()