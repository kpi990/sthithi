"""Opens the built Android app on an emulator, taps through the first screens and fails if it crashes. Used by the build."""
import re, subprocess, sys, time
def adb(*a): return subprocess.run(['adb', *a], capture_output=True, timeout=90).stdout
def screen():
    # A screen that never stops moving cannot be read. Remove the last reading, so an old screen is never taken for this one.
    adb('shell', 'rm', '-f', '/sdcard/u.xml'); adb('shell', 'uiautomator', 'dump', '/sdcard/u.xml')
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
def motion(on): adb('shell', 'settings', 'put', 'global', 'transition_animation_scale', '1' if on else '0')
motion(False) # the same as asking the phone for less movement: the mandalas rest
adb('logcat', '-c'); adb('shell', 'am', 'start', '-W', '-n', 'in.sankora.app/.MainActivity')
find('Begin', 120); time.sleep(2); shot('1-welcome')
tap('Begin'); find('Skip this'); shot('2-focus')
tap('Skip this'); find('Just show me around'); shot('3-start')
tap('Just show me around'); find('Your daily ritual'); shot('4-today')
tap('Manifest"'); find('Set an intention|Chosen for you|What matters to you now'); shot('5-manifest')
tap('Wisdom"'); find('Ganesha|New beginnings'); shot('6-wisdom')
tap('Today"'); tap('Begin the morning'); find('Skip ahead'); time.sleep(4); shot('7-breath-with-sound')
pid = adb('shell', 'pidof', 'in.sankora.app').decode().strip()
players = [l.strip() for l in adb('shell', 'dumpsys', 'audio').decode(errors='replace').split('\n') if 'AudioPlaybackConfiguration' in l and f'/{pid} ' in l]
print('sound |', '\n'.join(players)[:1500])
if not any('state:started' in l for l in players):
    print(adb('shell', 'dumpsys', 'audio').decode(errors='replace').split('players:')[-1][:1500]); print(adb('logcat', '-d', '--pid', pid).decode(errors='replace')[-5000:])
    sys.exit('no sound is playing')
tap('Skip ahead'); find('Set your sankalpa'); shot('8-write')
tap('Back'); find('Skip ahead'); motion(True); time.sleep(2)
frames = [adb('exec-out', 'screencap', '-p') for _ in range(4)]; shot('9-moving')
if len(set(frames)) < 4: sys.exit('the mandala does not move')
log = adb('logcat', '-d').decode(errors='replace')
if 'FATAL EXCEPTION' in log and 'in.sankora.app' in log: sys.exit(log[log.index('FATAL EXCEPTION'):][:3000])
print('opened and used without a crash')
