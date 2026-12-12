"""Exercise the user-facing offline tools, including negative cost and identity gates."""
from datetime import datetime, timezone
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class LaunchTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.base = Path(tmp.name)
        self.app = self.base / 'app'
        self.app.mkdir()
        self.budget = dict(profile='worker-d1', account='club', checked=datetime.now(timezone.utc).date().isoformat(),
                           verified_free=True, no_card=True, card_required=False, extras=[],
                           calls_day=2000, peak_cpu_us=5000, other_calls_day=0,
                           reads_per_call=10, writes_per_call=1, other_reads_day=0, other_writes_day=0,
                           database_mb=5, other_storage_mb=10)

    def run_tool(self, tool='estimate', code=0, extra=(), raw=None):
        script = ROOT / 'scripts' / (tool + '.py')
        self.assertTrue(script.is_file(), f'{tool} helper missing')
        file = self.base / 'budget.json'
        file.write_text(raw if raw is not None else json.dumps(self.budget), encoding='utf-8')
        result = subprocess.run([sys.executable, '-B', str(script), str(file), *extra],
                                cwd=self.app, capture_output=True, text=True, timeout=15)
        self.assertEqual(result.returncode, code, result.stderr + result.stdout)
        self.assertNotIn('private-sentinel', result.stdout + result.stderr)
        return json.loads(result.stdout)

    def test_headroom_counts_scanned_rows_not_queries(self):
        result = self.run_tool()
        self.assertEqual(result['decision'], 'hard_stop_fit')
        self.assertEqual(result['meters']['reads_day']['used'], 20000)
        self.budget['reads_per_call'] = 3000
        result = self.run_tool(code=1)
        self.assertEqual(result['limiting_meter'], 'reads_day')
        self.assertEqual(result['meters']['reads_day']['used'], 6000000)
        self.assertEqual(result['decision'], 'blocked')

    def test_account_and_resource_limits_require_positive_margin(self):
        for field, value in [('other_reads_day', 4980000), ('other_writes_day', 99000),
                             ('other_calls_day', 98000), ('database_mb', 501),
                             ('other_storage_mb', 4995), ('peak_cpu_us', 10001)]:
            with self.subTest(field=field):
                previous = self.budget[field]
                self.budget[field] = value
                self.assertEqual(self.run_tool(code=1)['decision'], 'blocked')
                self.budget[field] = previous

    def test_unknown_stale_trial_or_card_conflict_cannot_pass(self):
        for field, value in [('checked', '2001-01-01'), ('checked', '9999-12-31'),
                             ('verified_free', False), ('card_required', True), ('extras', ['trial']),
                             ('extras', ['unknown'])]:
            with self.subTest(field=field):
                previous = self.budget[field]
                self.budget[field] = value
                self.assertEqual(self.run_tool(code=1)['decision'], 'blocked')
                self.budget[field] = previous

    def test_metered_is_not_free_even_with_an_allowance(self):
        self.budget.update(no_card=False, extras=['metered'])
        self.assertEqual(self.run_tool(code=1)['decision'], 'charges_possible')

    def test_invalid_numbers_duplicate_keys_and_silent_typos_fail_closed(self):
        for value in (False, -1, 0.1, None, 'private-sentinel', float('inf')):
            self.budget['calls_day'] = value
            self.run_tool(code=2)
        self.budget['calls_day'] = 2000
        self.run_tool(code=2, raw='{"calls_day":3,' + json.dumps(self.budget)[1:])
        self.budget['exras'] = ['metered']
        self.run_tool(code=2)
        del self.budget['exras'], self.budget['other_reads_day']
        self.run_tool(code=2)

    def test_static_and_worker_without_database(self):
        self.budget = {k: v for k,v in self.budget.items() if k in
                       ('checked','verified_free','account','no_card','card_required','extras')}
        self.budget['profile'] = 'static'
        self.assertEqual(self.run_tool()['meters'], {})
        self.budget.update(profile='worker', calls_day=20, other_calls_day=0, peak_cpu_us=4500)
        self.assertEqual(self.run_tool()['meters']['calls_day']['used'], 20)

    def test_sample_is_not_evidence(self):
        sample = ROOT / 'templates/usage.json'
        self.assertTrue(sample.is_file())
        self.budget = json.loads(sample.read_text(encoding='utf-8'))
        self.assertEqual(self.run_tool(code=1)['decision'], 'blocked')

    def git(self, *args):
        return subprocess.check_output(['git', '-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid',
                                        *args], text=True, cwd=self.app).strip()

    def test_preflight_binds_actual_clean_revision_account_and_target_without_deploying(self):
        self.git('init', '-q')
        (self.app/'index.html').write_text('hello', encoding='utf-8')
        self.git('add', 'index.html')
        self.git('commit', '-qm', 'fixture')
        head = self.git('rev-parse', 'HEAD')
        evidence = self.base / 'checks.json'
        args = (str(evidence), '--account', 'club', '--target', 'supper')
        def check(code=1, **changes):
            checks = dict(account='club', target='supper', revision=head, checked=self.budget['checked'],
                          profile='worker-d1', mode='solo', review=True, local_flow=True, access=True,
                          bindings=True, recovery=True, scope=True, migrations=True, cost_inventory=True)
            evidence.write_text(json.dumps({**checks, **changes}), encoding='utf-8')
            return self.run_tool('preflight', code, args)
        self.assertEqual(check(0)['status'], 'evidence_complete')
        self.assertFalse(check(0)['deployed'])
        for field, value in [('verified_free', False), ('extras', ['metered']), ('account','other')]:
            prior = self.budget[field]
            self.budget[field] = value
            self.assertEqual(check()['status'], 'hold')
            self.budget[field] = prior
        for field, value in [('account', 'another'), ('target','other'), ('mode','team'), ('checked',''),
                             ('revision','old'), ('scope',1), ('profile','static'), ('local_flow',False),
                             ('migrations',None), ('cost_inventory',False), ('review',False), ('access',False)]:
            with self.subTest(field=field):
                self.assertEqual(check(**{field:value})['status'], 'hold')
        self.assertEqual(check(0, mode='team', staging=True)['status'], 'evidence_complete')
        (self.app/'extra').touch()
        self.assertEqual(check()['status'], 'hold')
