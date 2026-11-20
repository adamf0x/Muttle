import random

import requests
from bs4 import BeautifulSoup
import re
from rss_parser import parse

async def scrape():
    results = requests.get('https://reddit.com/r/DoggyDNA.rss')
    feed = parse(results.content)
    finalEntries = []
    for entry in feed.feed.entries:
        if(("bulborb" or "EmbarkVet") in entry.authors[0].content.name.content or "results" not in entry.title):
            continue
        finalEntries.append(entry)
    finalEntry = random.choice(finalEntries)
    print(finalEntry.title)
        