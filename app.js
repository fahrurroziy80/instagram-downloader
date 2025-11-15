const puppeteer = require("puppeteer");
const axios = require("axios");
const fs = require("fs");

async function downloadReel(url) {
    console.log("Mendapatkan data video...");

    const browser = await puppeteer.launch({
        headless: "new",
        args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });

    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle2" });

    // ambil direct video url dari meta og:video
    const videoUrl = await page.evaluate(() => {
        const meta = document.querySelector('meta[property="og:video"]');
        return meta ? meta.content : null;
    });

    if (!videoUrl) {
        console.log("❌ Tidak bisa menemukan URL video!");
        await browser.close();
        return;
    }

    console.log("URL video ditemukan:");
    console.log(videoUrl);

    // download video
    const filePath = "reel.mp4";
    const writer = fs.createWriteStream(filePath);

    const response = await axios({
        url: videoUrl,
        method: "GET",
        responseType: "stream"
    });

    response.data.pipe(writer);

    writer.on("finish", () => {
        console.log("✔️ Download selesai: " + filePath);
    });

    writer.on("error", () => {
        console.log("❌ Download gagal!");
    });

    await browser.close();
}

// contoh pemanggilan
const urlReel = process.argv[2];
if (!urlReel) {
    console.log("Cara pakai: node download.js <url-reel-instagram>");
    process.exit();
}

downloadReel(urlReel);
