
export function evaluateCondition(condition: string, data: Record<string, any>): boolean {
  if (!condition || !condition.trim()) return true

  try {
  
    const evalFn = new Function('data', `
      try {
        with (data) {
          return !!(${condition});
        }
      } catch (e) {
        return false;
      }
    `)
    return evalFn(data)
  } catch (err) {
    console.error(`[WorkflowEngine] Error parsing condition "${condition}":`, err)
    return false
  }
}
