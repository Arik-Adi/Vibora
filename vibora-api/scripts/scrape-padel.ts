import * as cheerio from 'cheerio';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

// Polyfill crypto if needed (for randomUUID in some deps, though unlikely used here)
if (!global.crypto) {
    global.crypto = require('crypto');
}

const OUT_PATH = path.resolve(__dirname, '../../vibora-web/src/assets/data/courts.json');
const URL = 'https://padel-zone.co.il/%d7%9e%d7%92%d7%a8%d7%a9%d7%99-%d7%a4%d7%90%d7%93%d7%9c-%d7%91%d7%99%d7%a9%d7%a8%d7%90%d7%9c/';

async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
    try {
        const encodedAddress = encodeURIComponent(address);
        const url = `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&limit=1`;

        const { data } = await axios.get(url, {
            headers: { 'User-Agent': 'ViboraPadelApp/1.0' }
        });

        if (data && data.length > 0) {
            return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        }
        return null;
    } catch (error) {
        //   console.error(`Geocoding error for ${address}`);
        return null;
    }
}

async function scrape() {
    console.log('Starting scrape of Padel Zone...');
    try {
        const { data } = await axios.get(URL);
        const $ = cheerio.load(data);
        const courts: any[] = [];

        $('.court-cube').each((i, element) => {
            const name = $(element).find('h2.elementor-heading-title').text().trim();
            const link = $(element).find('a').attr('href');
            const fullText = $(element).text().replace(/\s+/g, ' ');
            const addressMatch = fullText.match(/כתובת:(.*?)(לפרטים|$)/);
            let address = '';
            if (addressMatch && addressMatch[1]) {
                address = addressMatch[1].trim();
            }

            if (i === 0) {
                console.log('DEBUG First Court Text:', $(element).text().replace(/\s+/g, ' '));
            }
            if (name) {
                courts.push({ name, address, url: link });
            }
        });

        console.log(`Found ${courts.length} courts. Starting geocoding...`);

        for (let i = 0; i < courts.length; i++) {
            const court = courts[i];
            if (court.address) {
                console.log(`Geocoding (${i + 1}/${courts.length}): ${court.name} [${court.address}]`);
                const coords = await geocodeAddress(court.address);
                if (coords) {
                    court.location = { type: 'Point', coordinates: [coords.lng, coords.lat] };
                } else {
                    console.warn('Geocoding failed for:', court.name);
                }
                // Rate limit for Nominatim (1 sec)
                await new Promise(resolve => setTimeout(resolve, 1000));
            } else {
                console.warn('No address for:', court.name);
            }
        }

        const validCourts = courts.filter(c => c.location);
        console.log(`Successfully geocoded ${validCourts.length}/${courts.length} courts.`);

        // Ensure directory exists
        const dir = path.dirname(OUT_PATH);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        fs.writeFileSync(OUT_PATH, JSON.stringify(validCourts, null, 2));
        console.log(`Saved courts to ${OUT_PATH}`);

    } catch (error) {
        console.error('Scraping failed:', error);
    }
}

scrape();
