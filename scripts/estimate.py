#!/usr/bin/env python3
"""Estimate free-tier headroom from a non-secret Cloudflare workload record, offline."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path

# Conservative snapshot, not live entitlements. See references/free-launch.md.
SNAPSHOT = '2026-12-12'
LIMITS = {'calls_day': 100_000, 'peak_cpu_us': 10_000, 'reads_day': 5_000_000,
          'writes_day': 100_000, 'database_mb': 500, 'storage_mb': 5_000}


def today():
    return datetime.now(timezone.utc).date().isoformat()


def read_record(path):
    def unique(pairs):
        if len(pairs) != len(dict(pairs)):
            raise ValueError('Duplicate key')
        return dict(pairs)
    with Path(path).open('rb') as f:
        data = f.read(65_537)
    if len(data) > 65_536:
        raise ValueError('Oversize record')
    record = json.loads(data.decode('utf-8'), object_pairs_hook=unique)
    if not isinstance(record, dict):
        raise ValueError('Expected an object')
    return record


def estimate(data):
    profile = data.get('profile')
    if profile not in ('static', 'worker', 'worker-d1'):
        raise ValueError('Unknown profile')
    fields = {'account', 'profile', 'checked', 'verified_free', 'no_card', 'card_required', 'extras'}
    numbers = set()
    if profile != 'static':
        numbers.update(('calls_day', 'other_calls_day', 'peak_cpu_us'))
    if profile == 'worker-d1':
        numbers.update(('reads_per_call', 'writes_per_call', 'other_reads_day', 'other_writes_day',
                        'database_mb', 'other_storage_mb'))
    if set(data) != fields | numbers or any(type(data[k]) is not int or not 0 <= data[k] <= 10**15 for k in numbers):
        raise ValueError('Invalid fields or counts')
    if not isinstance(data['extras'], list) or not isinstance(data['account'], str):
        raise ValueError('Invalid cost inventory')
    reasons = []
    if not data['account'].strip() or data['checked'] != today() or data['verified_free'] is not True:
        reasons.append('Confirm account, recurring Free plan and current limits today (UTC).')
    if type(data['no_card']) is not bool or type(data['card_required']) is not bool:
        reasons.append('Resolve payment prerequisites.')
    elif data['no_card'] and data['card_required']:
        reasons.append('Card required but excluded.')
    if any(kind not in ('metered', 'hard_stop') for kind in data['extras']):
        reasons.append('Extra service is paid, temporary, unknown or over capacity.')
    usage = {}
    if profile != 'static':
        calls = data['calls_day']
        if not calls or not data['peak_cpu_us']:
            reasons.append('Model at least one dynamic request and its peak CPU.')
        usage.update(calls_day=calls + data['other_calls_day'], peak_cpu_us=data['peak_cpu_us'])
    if profile == 'worker-d1':
        if not data['database_mb'] or not (data['reads_per_call'] or data['writes_per_call']):
            reasons.append('Include database operations and storage, rounded up.')
        usage.update(reads_day=calls * data['reads_per_call'] + data['other_reads_day'],
                     writes_day=calls * data['writes_per_call'] + data['other_writes_day'],
                     database_mb=data['database_mb'], storage_mb=data['database_mb'] + data['other_storage_mb'])
    meters = {}
    for name, used in usage.items():
        cap = LIMITS[name]
        meters[name] = {'used': used, 'limit': cap, 'remaining': cap - used}
        if used >= cap:
            reasons.append(name + ': no margin; reduce usage and remeasure.')
    decision = 'blocked' if reasons else 'hard_stop_fit'
    if 'metered' in data['extras']:
        reasons.append('Metered overages possible. Exclude this feature or revisit the budget explicitly.')
        if decision != 'blocked':
            decision = 'charges_possible'
    return {'decision': decision, 'reasons': reasons, 'limits_as_of': SNAPSHOT, 'meters': meters,
            'limiting_meter': max(usage, key=lambda k: usage[k] / LIMITS[k], default=None),
            'scope': 'offline model; account, prices and usage not independently verified'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('usage')
    args = parser.parse_args()
    try:
        report = estimate(read_record(args.usage))
    except (OSError, ValueError, RecursionError):
        print(json.dumps({'decision': 'invalid', 'error': 'Check usage JSON against references/free-launch.md.'}))
        return 2
    print(json.dumps(report, indent=2))
    return 0 if report['decision'] == 'hard_stop_fit' else 1


if __name__ == '__main__':
    raise SystemExit(main())
