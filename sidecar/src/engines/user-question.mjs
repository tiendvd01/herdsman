// Normalize engine input without carrying any prefilled answers into the event log.
export function userQuestions(questions) {
  if (!Array.isArray(questions) || !questions.length) return null;
  const result = [];
  const ids = new Set();
  for (const question of questions) {
    if (typeof question?.id !== 'string' || !question.id || ids.has(question.id) ||
        typeof question.question !== 'string' || !question.question.trim()) return null;
    ids.add(question.id);
    const options = Array.isArray(question.options) ? question.options
      .filter((option) => typeof option?.label === 'string' && option.label.trim())
      .map(({ label, description }) => ({ label, description: typeof description === 'string' ? description : '' })) : [];
    result.push({
      id: question.id,
      question: question.question,
      options,
      multiSelect: question.multiSelect === true,
      isSecret: question.isSecret === true,
    });
  }
  return result;
}
