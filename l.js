const axios = require('axios');
const fs = require('fs');
const http = require('http');
const https = require('https');

// ================= CẤU HÌNH =================
const VERBOSE = false; // Đổi thành true nếu muốn xem log tiến trình

const API_SOURCES = [
  // ----- ProxyScrape (các endpoint khác nhau) -----
  'https://api.proxyscrape.com/v2/?request=displayproxies&protocol=http&timeout=10000&country=all',
  'https://api.proxyscrape.com/v2/?request=getproxies&protocol=http',
  'https://api.proxyscrape.com/v4/free-proxy-list/get?request=display_proxies&proxy_format=protocolipport&format=text',

  // ----- Proxy-List.download -----
  'https://www.proxy-list.download/api/v1/get?type=http',
  'https://www.proxy-list.download/api/v1/get?type=http&anon=elite',

  // ----- OpenProxyList -----
  'https://api.openproxylist.xyz/http.txt',
  'https://openproxylist.xyz/http.txt',

  // ----- Các dịch vụ khác -----
  'https://proxyspace.pro/http.txt',
  'https://premiumproxy.net/full-proxy-list',
  'https://proxypedia.org/',
  'https://api.proxifly.dev/proxy?protocol=http&quantity=500&format=text',
  'https://proxyroller.com/api/proxy?count=100&format=txt',
  'https://api.good-proxies.ru/getfree.php?count=1000&key=freeproxy',

  // ----- Geonode (JSON) -----
  'https://proxylist.geonode.com/api/proxy-list?limit=500&protocols=http',

  // ========== GitHub Raw – Các repo phổ biến ==========
  // (Đã có trong file gốc)
  'https://raw.githubusercontent.com/TheSpeedX/PROXY-List/master/http.txt',
  'https://raw.githubusercontent.com/ShiftyTR/Proxy-List/master/http.txt',
  'https://raw.githubusercontent.com/monosans/proxy-list/main/proxies/http.txt',
  'https://raw.githubusercontent.com/roosterkid/openproxylist/main/http.txt',
  'https://raw.githubusercontent.com/elliottophellia/yakumo/master/results/http/global/http_global.txt',
  'https://raw.githubusercontent.com/hanwayTech/free-proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/ALIILAPRO/Proxy/main/http.txt',
  'https://raw.githubusercontent.com/RX4096/proxy-list/main/online/http.txt',
  'https://raw.githubusercontent.com/jetkai/proxy-list/main/online-proxies/txt/proxies-http.txt',
  'https://raw.githubusercontent.com/clarketm/proxy-list/master/proxy-list-raw.txt',
  'https://raw.githubusercontent.com/proxifly/free-proxy-list/main/proxies/all/data.txt',

  // ========== BỔ SUNG THÊM NHIỀU REPO KHÁC ==========
  'https://raw.githubusercontent.com/hookzof/socks5_list/master/proxy.txt', // có cả http
  'https://raw.githubusercontent.com/prxverse/proxy-list/main/proxy-list/http.txt',
  'https://raw.githubusercontent.com/opsxcq/proxy-list/master/list.txt',
  'https://raw.githubusercontent.com/vakhov/fresh-proxy-list/master/http.txt',
  'https://raw.githubusercontent.com/saisuiu/Proxy-List/master/http.txt',
  'https://raw.githubusercontent.com/mauricelam/Proxy-List/master/http.txt',
  'https://raw.githubusercontent.com/mmpx12/proxy-list/master/http.txt',
  'https://raw.githubusercontent.com/parkr/okay/master/proxies.txt',
  'https://raw.githubusercontent.com/anon0ny/Proxy-List/main/http.txt',
  'https://raw.githubusercontent.com/zloi-user/hideip.me/main/http.txt',
  'https://raw.githubusercontent.com/febryardiansyah/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/aydinnyunus/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/soxfor/Proxy-List/master/http.txt',
  'https://raw.githubusercontent.com/skqksh/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/nbl0/poxy/main/http.txt',
  'https://raw.githubusercontent.com/hendra-ugm/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/UserR3X/proxy-list/main/online/http.txt',
  'https://raw.githubusercontent.com/ErcinDedeoglu/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/peaceloving/Proxy-List/master/http.txt',
  'https://raw.githubusercontent.com/saschazesiger/Free-Proxies/master/http.txt',
  'https://raw.githubusercontent.com/iamvikashkumar/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/mertguvencli/http-proxy-list/main/proxy-list/data.txt',
  'https://raw.githubusercontent.com/officialputuid/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/zevtyardt/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/sunny9577/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/AbirHasan2005/Proxy-List/main/http.txt',
  'https://raw.githubusercontent.com/rojan-gh/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/availabs/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/mrzhuzhe/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/harshitsingh5/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/gitwoid/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/firefart/proxy-list/master/http.txt',
  'https://raw.githubusercontent.com/emirhanai/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/dvn0/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/cizixs/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/chocol4te/Proxy-List/main/http.txt',
  'https://raw.githubusercontent.com/bismuth-01/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/awaisawan12/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/ashraf966/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/anshumanv/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/amirhossein-zarrabi/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/amiremohamadi/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/aliyazdi75/proxy-list/main/http.txt',
  'https://raw.githubusercontent.com/ahmadrafiee/proxy-list/main/http.txt',
  // Có thể thêm nhiều hơn nữa nếu cần
];

const TEST_URL = 'http://httpbin.org/ip';
const CHECK_TIMEOUT = 2000;      // 2 giây (đã sửa)
const MAX_CONCURRENT = 800;      // 800 kết nối song song
const OUTPUT_FILE = 'http.txt';
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

// Tăng giới hạn kết nối
const httpAgent = new http.Agent({ keepAlive: true, maxSockets: Infinity });
const httpsAgent = new https.Agent({ keepAlive: true, maxSockets: Infinity });
// ============================================

// ------------------ Semaphore -----------------
class Semaphore {
  constructor(max) {
    this.max = max;
    this.current = 0;
    this.queue = [];
  }
  acquire() {
    if (this.current < this.max) {
      this.current++;
      return Promise.resolve();
    }
    return new Promise(resolve => this.queue.push(resolve));
  }
  release() {
    if (this.queue.length) {
      const resolve = this.queue.shift();
      resolve();
    } else {
      this.current--;
    }
  }
}
// ---------------------------------------------

// ----- Lấy proxy từ API (không log) ----------
function parseProxyList(text, sourceUrl) {
  const proxies = [];
  text = text.trim();
  if (!text) return proxies;

  // Xử lý JSON (Geonode)
  if (sourceUrl.includes('geonode.com')) {
    try {
      const data = JSON.parse(text);
      if (data?.data) {
        for (const item of data.data) {
          if (item.ip && item.port) {
            proxies.push(`${item.ip}:${item.port}`);
          }
        }
      }
      return proxies;
    } catch (_) {}
  }

  // Xử lý plain text
  for (const line of text.split('\n')) {
    const p = line.trim();
    // Chỉ lấy dòng có định dạng ip:port (có dấu hai chấm)
    if (p && !p.startsWith('#') && !p.startsWith('//') && p.includes(':')) {
      proxies.push(p);
    }
  }
  return proxies;
}

async function fetchProxiesFromSource(url) {
  try {
    const resp = await axios.get(url, {
      timeout: 15000,
      headers: { 'User-Agent': USER_AGENT },
      httpAgent,
      httpsAgent,
    });
    if (resp.status === 200) {
      return parseProxyList(resp.data, url);
    }
  } catch (_) {}
  return [];
}

async function fetchAllProxies() {
  const results = await Promise.all(API_SOURCES.map(url => fetchProxiesFromSource(url)));
  const all = results.flat();
  const unique = [...new Set(all)];
  if (VERBOSE) {
    console.log(`[+] Tổng proxy thu thập: ${all.length}`);
    console.log(`[+] Sau khi lọc trùng: ${unique.length} proxy duy nhất`);
  }
  return unique;
}
// ---------------------------------------------

// ----- Kiểm tra proxy (không log) ------------
async function checkProxy(proxy, sem) {
  await sem.acquire();
  try {
    const [host, port] = proxy.split(':');
    const resp = await axios.get(TEST_URL, {
      proxy: { host, port: parseInt(port), protocol: 'http' },
      timeout: CHECK_TIMEOUT,
      headers: { 'User-Agent': USER_AGENT },
      httpAgent,
      httpsAgent,
    });
    if (resp.status === 200) return proxy;
  } catch (_) {}
  finally {
    sem.release();
  }
  return null;
}

async function checkAllProxies(proxies) {
  const sem = new Semaphore(MAX_CONCURRENT);
  let live = [];
  const tasks = proxies.map(p => 
    checkProxy(p, sem).then(result => {
      if (result) live.push(result);
      return result;
    })
  );
  await Promise.all(tasks);
  return live;
}
// ---------------------------------------------

// -------------------- MAIN --------------------
async function main() {
  // 1. Lấy proxy từ nhiều API
  const proxies = await fetchAllProxies();
  if (!proxies.length) {
    if (VERBOSE) console.log('[-] Không có proxy nào.');
    return;
  }

  // 2. Kiểm tra live (vừa scan vừa check)
  const live = await checkAllProxies(proxies);

  // 3. Chỉ xoá file cũ sau khi check xong
  if (fs.existsSync(OUTPUT_FILE)) {
    fs.unlinkSync(OUTPUT_FILE);
  }

  // 4. Lưu proxy live vào file (nếu có)
  if (live.length) {
    fs.writeFileSync(OUTPUT_FILE, live.join('\n'), 'utf8');
    if (VERBOSE) console.log(`[+] Đã lưu ${live.length} proxy live vào ${OUTPUT_FILE}`);
  } else {
    if (VERBOSE) console.log('[-] Không có proxy live, file không được tạo.');
  }
}

main().catch(() => {});
// ---------------------------------------------