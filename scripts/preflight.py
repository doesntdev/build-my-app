#!/usr/bin/env python3
"""Compare local Git state and declared launch evidence. Never connect or publish."""
import argparse
import json
from pathlib import Path
import subprocess

from estimate import estimate, read_record, today


def git(*args):
    return subprocess.run(['git', '--no-optional-locks', '-c', 'core.fsmonitor=false', *args],
                          capture_output=True, text=True, timeout=10, check=True).stdout.strip()


def preflight(usage, checks, account, target):
    budget = estimate(usage)
    missing = []
    if budget['decision'] != 'hard_stop_fit':
        missing.append('budget')
    if not account.strip() or usage['account'] != account or checks.get('account') != account:
        missing.append('account')
    if not target.strip() or checks.get('target') != target:
        missing.append('target')
    if checks.get('checked') != today():
        missing.append('fresh evidence (UTC)')
    if checks.get('profile') != usage['profile']:
        missing.append('profile')
    required = ['review', 'local_flow', 'access', 'bindings', 'recovery', 'scope', 'cost_inventory']
    if usage['profile'] == 'worker-d1':
        required.append('migrations')
    if checks.get('mode') == 'team':
        required.append('staging')
    elif checks.get('mode') != 'solo':
        missing.append('delivery mode')
    missing.extend(k for k in required if checks.get(k) is not True)
    try:
        if Path(git('rev-parse', '--show-toplevel')).resolve() != Path.cwd().resolve():
            missing.append('run from application root')
        if git('rev-parse', '--verify', 'HEAD') != checks.get('revision'):
            missing.append('revision')
        if git('status', '--porcelain', '--untracked-files=normal', '--ignore-submodules=none'):
            missing.append('dirty checkout')
    except (OSError, UnicodeError, subprocess.SubprocessError):
        missing.append('Git state unavailable')
    return {'status': 'hold' if missing else 'evidence_complete', 'missing': missing,
            'budget': budget, 'deployed': False,
            'scope': 'offline Git and evidence check only; not authorization or live verification'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('usage')
    parser.add_argument('checks')
    parser.add_argument('--account', required=True)
    parser.add_argument('--target', required=True)
    args = parser.parse_args()
    try:
        report = preflight(read_record(args.usage), read_record(args.checks), args.account, args.target)
    except (OSError, ValueError, RecursionError):
        print(json.dumps({'status': 'invalid', 'deployed': False, 'error': 'Check both JSON records.'}))
        return 2
    print(json.dumps(report, indent=2))
    return int(report['status'] != 'evidence_complete')


if __name__ == '__main__':
    raise SystemExit(main())
