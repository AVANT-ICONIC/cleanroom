import { createPlan } from '../src/plan.mjs';

// Simulate a result with violations that have empty paths
const result = {
  violations: [
    { id: 'test-id-1', rule: 'policy/budget-exceeded', paths: [], message: 'Budget exceeded', detail: 'policy/budget-exceeded:max=5' },
    { id: 'test-id-2', rule: 'policy/managed-file', paths: ['src/file1.mjs'], message: 'File missing', detail: 'src/file1.mjs' }
  ],
  findings: [],
  graph: new Map(),
  entropy: 10
};

try {
  const plan = createPlan(result, { root: '.' });
  console.log('Plan created successfully');
  console.log('Phases:', plan.phases.length);
  for (const phase of plan.phases) {
    console.log('Phase:', phase.rule, 'batches:', phase.batches.length);
    for (const batch of phase.batches) {
      console.log('  Batch:', batch.id, 'paths:', batch.paths);
    }
  }
} catch (e) {
  console.error('Error:', e.message);
  console.error(e.stack);
}