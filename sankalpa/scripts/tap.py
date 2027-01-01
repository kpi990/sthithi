"""Opens the built Android app on an emulator, taps through the first screens and fails if it crashes. Used by the build."""
import re, subprocess, sys, time
def adb(*a): return subprocess.run(['adb', *a], capture_output=True, timeout=90).stdout
def screen():
    adb('shell', 'uiautomator', 'dump', '/sdcard/u.xml')
    return adb('exec-out', 'cat', '/sdcard/u.xml').decode(errors='replace')
def shot(n): open(f'shots/android-{n}.png', 'wb').write(adb('exec-out', 'screencap', '-p')); print(n, '|', ' | '.join(t for t in re.findall(r' text="([^"]+)"', screen()))[:600])
def find(words, secs=60):
    end = time.time() + secs
    while time.time() < end:
        x = screen()
        for m in re.finditer(r'<node [^>]*>', x):
            if re.search(rf'(text|content-desc)="{words}', m[0]):
                a, b, c, d = map(int, re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', m[0]).groups())
                return (a + c) // 2, (b + d) // 2
        time.sleep(1)
    shot('stuck'); print(screen()[:3000]); print(adb('logcat', '-d', '-s', 'AndroidRuntime:E', 'ReactNativeJS:*').decode(errors='replace')[-4000:])
    sys.exit(f'could not find: {words}')
def tap(words): adb('shell', 'input', 'tap', *map(str, find(words)))
adb('logcat', '-c'); adb('shell', 'am', 'start', '-W', '-n', 'in.sankora.app/.MainActivity')
find('Begin', 120); time.sleep(2); shot('1-welcome')
tap('Begin'); find('Skip this'); shot('2-focus')
tap('Skip this'); time.sleep(3); shot('3-today')
tap('Manifest'); find('Set an intention|All 80 techniques'); time.sleep(1); shot('4-manifest')
log = adb('logcat', '-d').decode(errors='replace')
if 'FATAL EXCEPTION' in log and 'in.sankora.app' in log: sys.exit(log[log.index('FATAL EXCEPTION'):][:3000])
print('opened and used without a crash')
