import {
  isConflictError,
  isNotFoundError,
  isUnansweredError,
} from '@/utils/api-error';
import { getFailureAdviceKey } from '@/utils/failure-advice-key';

interface ISaveFailureKeys {
  titleKey: string;
  reasonKey: string;
}

// The request may have reached the server, so the text cannot say "not saved".
const NO_ANSWER_KEYS: ISaveFailureKeys = {
  titleKey: 'budgetsPage:form.failure.noAnswer.title',
  reasonKey: 'budgetsPage:form.failure.noAnswer.reason',
};

const getCreateFailureReasonKey = (error: unknown): string => {
  if (isConflictError(error)) return 'budgetsPage:form.failure.hasBudget';
  if (isNotFoundError(error)) return 'budgetsPage:form.failure.categoryDeleted';
  return getFailureAdviceKey(error);
};

export const getCreateFailureKeys = (error: unknown): ISaveFailureKeys =>
  isUnansweredError(error)
    ? NO_ANSWER_KEYS
    : {
        titleKey: 'budgetsPage:form.notCreated',
        reasonKey: getCreateFailureReasonKey(error),
      };

export const getUpdateFailureKeys = (error: unknown): ISaveFailureKeys =>
  isUnansweredError(error)
    ? NO_ANSWER_KEYS
    : {
        titleKey: 'budgetsPage:form.notChanged',
        reasonKey: isNotFoundError(error)
          ? 'budgetsPage:form.failure.budgetDeleted'
          : getFailureAdviceKey(error),
      };
