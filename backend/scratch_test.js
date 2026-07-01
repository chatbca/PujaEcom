async function run() {
  try {
    const url = "https://images.weserv.nl/?url=https%3A%2F%2Fupload.wikimedia.org%2Fwikipedia%2Fcommons%2F6%2F68%2FDhoti_clothing.jpg";
    console.log("Fetching:", url);
    const res = await fetch(url, { method: 'HEAD' });
    console.log("Status:", res.status);
  } catch (err) {
    console.error(err);
  }
}
run();

