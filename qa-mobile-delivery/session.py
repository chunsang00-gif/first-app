from playwright.sync_api import sync_playwright
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import Popen,PIPE
import json
here=Path(__file__).resolve().parent
with TemporaryDirectory() as d,sync_playwright() as w:
 def start():
  p=Popen(['node',str(here/'server.cjs'),d],stdout=PIPE,text=True);return p,'http://127.0.0.1:'+p.stdout.readline().strip()
 proc,url=start()
 try:
  browser=w.chromium.launch(executable_path=__import__('shutil').which('google-chrome'),args=['--no-sandbox'])
  def tab():
   ctx=browser.new_context(viewport={'width':390,'height':844})
   ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url+'/') else route.abort())
   page=ctx.new_page();page.goto(url);return ctx,page
  ctx,p=tab()
  inp={'status':'ready','calculationInput':{'calendar':'solar','gender':'male','mbti':'ISFP','birthDate':'1994-10-15','birthTime':'02:20','readerDecision':'적금을 유지할지 대출을 상환할지 고민입니다.'}}
  r=p.request.post(url+'/api/checkout/start',data={'analysisInput':inp});assert r.status==201,r.status
  row=r.json(); pending={k:row[k] for k in ['orderId','ownerToken','amount']};pending['analysisInput']=inp
  p.evaluate("""p=>{sessionStorage.setItem('sajuAdaptiveCheckoutPendingV1',JSON.stringify(p));sessionStorage.setItem('reportJobId','00000000-0000-4000-8000-000000000001');sessionStorage.setItem('reportJobAccessToken','b'.repeat(64));}""",pending)
  p.goto(url+'/?checkout=success&orderId='+row['orderId']+'&amount=9900&paymentKey=offline-browser-test')
  p.get_by_role('button',name='내 유료 보고서 작성 시작').click(timeout=6000)
  p.get_by_text('상환에 쓸 수 있는 돈부터',exact=True).first.wait_for(timeout=8500)
  assert p.locator('#reportBody section[id^=detail-]').count()>=6
  print('First delivery displayed',flush=True);ctx.close();proc.terminate();proc.wait();proc,url=start()
  ctx,p=tab();p.get_by_role('button',name='기존 유료 보고서 복구').click();p.get_by_placeholder('복구 코드 입력').fill('SMB1:'+row['orderId']+':'+row['ownerToken']);p.get_by_role('button',name='기존 주문 조회').click()
  p.route('**/api/report-status?*',lambda route:route.abort(),times=1)
  p.get_by_role('button',name='기존 보고서 조회').click()
  p.get_by_role('button',name='기존 보고서 다시 조회').click(timeout=6500)
  p.get_by_text('상환에 쓸 수 있는 돈부터',exact=True).first.wait_for(timeout=8500)
  assert (Path(d)/'counts').read_text().splitlines()==['confirm']+['replay']*6;print('Fresh browser and restarted server displayed saved report. One simulated confirmation and six archived responses.')
 finally: proc.terminate();proc.wait()
