import asyncio
import breed_scraper as scraper

async def main():
    await scraper.scrape()


if __name__ == "__main__":
    asyncio.run(main())
