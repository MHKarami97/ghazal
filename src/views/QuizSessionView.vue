<template>
  <div class="max-w-2xl mx-auto space-y-6 pb-16">
    <!-- وضعیت لودینگ سوالات -->
    <LoadingState v-if="isLoading" message="در حال آماده‌سازی جلسه آزمون..." />

    <!-- خلاصه پایان جلسه آزمون -->
    <div
      v-else-if="isFinished"
      class="p-6 sm:p-8 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft text-center space-y-6"
    >
      <div class="w-16 h-16 mx-auto rounded-3xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold text-2xl">
        <Award class="w-8 h-8" />
      </div>

      <div>
        <h3 class="text-2xl font-black text-ink-900 dark:text-ink-50 mb-1">
          جلسه تمرین به پایان رسید!
        </h3>
        <p class="text-xs text-ink-500">
          با مرور مستمر، مسیر تثبیت اشعار در حافظه پایدار شما تکمیل خواهد شد.
        </p>
      </div>

      <!-- آمار عملکرد این جلسه -->
      <div class="grid grid-cols-3 gap-3">
        <div class="p-4 rounded-2xl bg-paper-warm dark:bg-paper-dark border border-ink-200/60 dark:border-paper-border">
          <div class="text-xl font-black text-ink-900 dark:text-ink-100">
            {{ toPersianDigits(questions.length) }}
          </div>
          <div class="text-[11px] text-ink-500 mt-1">تعداد سؤالات</div>
        </div>

        <div class="p-4 rounded-2xl bg-paper-warm dark:bg-paper-dark border border-ink-200/60 dark:border-paper-border">
          <div class="text-xl font-black text-emerald-600">
            {{ toPersianDigits(correctCount) }}
          </div>
          <div class="text-[11px] text-ink-500 mt-1">پاسخ‌های صحیح</div>
        </div>

        <div class="p-4 rounded-2xl bg-paper-warm dark:bg-paper-dark border border-ink-200/60 dark:border-paper-border">
          <div class="text-xl font-black text-brand-600">
            {{ toPersianDigits(accuracyPercent) }}٪
          </div>
          <div class="text-[11px] text-ink-500 mt-1">درصد دقت</div>
        </div>
      </div>

      <div v-if="wrongAnswers.length > 0" class="text-right space-y-2">
        <h4 class="text-sm font-bold text-ink-900 dark:text-ink-100">موارد نیازمند مرور</h4>
        <div
          v-for="item in wrongAnswers"
          :key="item.question.id"
          class="p-3 rounded-xl bg-rose-500/5 border border-rose-500/20 text-xs leading-relaxed"
        >
          <div class="font-bold text-brand-700 dark:text-brand-300 mb-1">
            {{ item.question.poetName }} » {{ item.question.poemTitle }}
          </div>
          <div class="text-ink-700 dark:text-ink-300">{{ item.question.answer }}</div>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-3 pt-4">
        <button
          @click="restartQuiz"
          class="py-3 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition-colors"
        >
          شروع مجدد همین آزمون
        </button>
        <router-link
          to="/memorize"
          class="py-3 px-6 rounded-xl border border-ink-200 dark:border-paper-border text-ink-700 dark:text-ink-300 font-bold text-xs hover:bg-ink-100 transition-colors"
        >
          بازگشت به بخش حفظ
        </router-link>
      </div>
    </div>

    <!-- جریان سؤالات فعال -->
    <template v-else-if="currentQuestion">
      <!-- نوار پیشرفت بالای سوال و تنظیم عبور به بعدی -->
      <div class="space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
          <div class="flex items-center gap-3">
            <span class="font-bold text-ink-700 dark:text-ink-300">
              سؤال {{ toPersianDigits(currentIndex + 1) }} از {{ toPersianDigits(questions.length) }}
            </span>
            <span>دقت: {{ toPersianDigits(accuracyPercent) }}٪</span>
          </div>

          <button
            v-if="mode !== 'word_hiding'"
            type="button"
            @click="appStore.quizAutoAdvance = !appStore.quizAutoAdvance"
            class="px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors"
            :class="appStore.quizAutoAdvance
              ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
              : 'border-brand-500/40 bg-brand-500/10 text-brand-700 dark:text-brand-300'"
            title="تغییر نحوه رفتن به سؤال بعدی پس از پاسخ"
          >
            {{ appStore.quizAutoAdvance ? 'عبور خودکار به بعدی' : 'عبور با تایید شما' }}
          </button>
        </div>

        <div class="w-full bg-ink-200 dark:bg-ink-800 h-2 rounded-full overflow-hidden">
          <div
            class="bg-brand-500 h-full rounded-full transition-all duration-300"
            :style="{ width: `${((currentIndex + 1) / questions.length) * 100}%` }"
          ></div>
        </div>
      </div>

      <!-- کامپوننت آزمون متناسب با Mode -->
      <div class="mt-4" :key="currentQuestion.id">
        <QuizCloze
          v-if="mode === 'cloze'"
          :question="currentQuestion"
          @answered="handleAnswer"
        />
        <QuizReorder
          v-else-if="mode === 'reorder'"
          :question="currentQuestion"
          @answered="handleAnswer"
        />
        <QuizMultipleChoice
          v-else-if="mode === 'multiple_choice' || mode === 'guess_metre' || mode === 'next_couplet' || mode === 'rhyme_match'"
          :question="currentQuestion"
          @answered="handleAnswer"
        />
        <QuizTyping
          v-else-if="mode === 'typing'"
          :question="currentQuestion"
          @answered="handleAnswer"
        />
        <QuizGuessPoet
          v-else-if="mode === 'guess_poet'"
          :question="currentQuestion"
          @answered="handleAnswer"
        />
        <QuizGuessDevice
          v-else-if="mode === 'guess_device'"
          :question="currentQuestion"
          @answered="handleAnswer"
        />
        <QuizWordHiding
          v-else-if="mode === 'word_hiding'"
          :question="currentQuestion"
          @answered="handleAnswer"
        />
      </div>

      <!-- نوار تایید و رفتن به سؤال بعدی پس از ثبت پاسخ -->
      <transition name="fade">
        <div
          v-if="isQuestionAnswered && lastAnswerFeedback"
          class="p-4 rounded-2xl border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          :class="lastAnswerFeedback.isCorrect
            ? 'bg-emerald-500/10 border-emerald-500/30'
            : 'bg-rose-500/10 border-rose-500/30'"
        >
          <div class="flex items-start gap-2.5 min-w-0">
            <CheckCircle2 v-if="lastAnswerFeedback.isCorrect" class="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <XCircle v-else class="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div class="min-w-0 text-xs leading-relaxed">
              <div
                class="font-black text-sm"
                :class="lastAnswerFeedback.isCorrect ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200'"
              >
                {{ lastAnswerFeedback.isCorrect ? 'آفرین! پاسخ صحیح بود.' : 'پاسخ نادرست بود.' }}
              </div>
              <div v-if="!lastAnswerFeedback.isCorrect" class="text-ink-700 dark:text-ink-200 mt-0.5">
                پاسخ درست: <strong class="font-bold">{{ lastAnswerFeedback.correctAnswer }}</strong>
              </div>
              <div v-if="appStore.quizAutoAdvance" class="text-[11px] text-ink-500 mt-0.5">
                در حال انتقال خودکار به سؤال بعدی...
              </div>
            </div>
          </div>

          <button
            type="button"
            @click="advanceToNext"
            class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-sm transition-all active:scale-95 flex items-center justify-center gap-1.5 shrink-0"
          >
            <span>{{ isLastQuestion ? 'پایان و مشاهده نتیجه' : 'سؤال بعدی' }}</span>
            <ArrowLeft class="w-4 h-4" />
          </button>
        </div>
      </transition>
    </template>

    <!-- در صورت نبود هیچ سوالی -->
    <div
      v-else
      class="p-8 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border text-center space-y-4"
    >
      <h4 class="font-bold text-base text-ink-900 dark:text-ink-100">
        {{ isDueOnly ? 'کارتی برای مرور امروز وجود ندارد' : 'سؤالی برای این آزمون یافت نشد' }}
      </h4>
      <p class="text-xs text-ink-500 max-w-md mx-auto leading-relaxed">
        {{ isDueOnly
          ? 'همه کارت‌های این فهرست مرور شده‌اند. می‌توانید یکی از حالت‌های تمرین آزاد را انتخاب کنید.'
          : 'برای تمرین در این حالت، می‌توانید ابیاتی را به فهرست حفظ اضافه نمایید یا از بخش شاعران، دیوان شعر دلخواهتان را برای استفاده آفلاین دانلود فرمایید.' }}
      </p>
      <router-link
        to="/memorize"
        class="inline-block py-2.5 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition-colors"
      >
        رفتن به بخش حفظ شعر
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRoute } from 'vue-router';
import { quizService } from '../services/QuizService';
import { useAppStore } from '../stores/appStore';
import { useMemorizeStore } from '../stores/memorizeStore';
import { toPersianDigits } from '../utils/persianNormalizer';
import type { QuizMode, QuizQuestion } from '../types/quiz';
import LoadingState from '../components/common/LoadingState.vue';
import QuizCloze from '../components/memorize/QuizCloze.vue';
import QuizReorder from '../components/memorize/QuizReorder.vue';
import QuizMultipleChoice from '../components/memorize/QuizMultipleChoice.vue';
import QuizTyping from '../components/memorize/QuizTyping.vue';
import QuizGuessPoet from '../components/memorize/QuizGuessPoet.vue';
import QuizGuessDevice from '../components/memorize/QuizGuessDevice.vue';
import QuizWordHiding from '../components/memorize/QuizWordHiding.vue';
import { Award, ArrowLeft, CheckCircle2, XCircle } from 'lucide-vue-next';

interface WrongAnswer {
  question: QuizQuestion;
  answer: string;
}

const QUESTION_COUNT = 10;
const GRADE_CORRECT = 4;
const GRADE_WRONG = 0;

var route = useRoute();
var appStore = useAppStore();
var memorizeStore = useMemorizeStore();

var mode = computed(function () {
  return (route.params.mode as QuizMode) || 'multiple_choice';
});

var deckId = computed<number | undefined>(function () {
  var raw = Array.isArray(route.query.deck) ? route.query.deck[0] : route.query.deck;
  if (raw === undefined || raw === null || raw === '') return undefined;
  var parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
});

var isDueOnly = computed(function () {
  return route.query.due === '1';
});

var questions = ref<QuizQuestion[]>([]);
var wrongAnswers = ref<WrongAnswer[]>([]);
var currentIndex = ref<number>(0);
var correctCount = ref<number>(0);
var answeredCount = ref<number>(0);
var isLoading = ref<boolean>(true);
var isFinished = ref<boolean>(false);
var isProcessing = ref<boolean>(false);
var isQuestionAnswered = ref<boolean>(false);
var lastAnswerFeedback = ref<{ isCorrect: boolean; answer: string; correctAnswer: string } | null>(null);
var autoAdvanceTimer: number | null = null;
var sessionToken = 0;

onMounted(startQuiz);

onBeforeUnmount(function () {
  clearAutoAdvanceTimer();
});

watch(
  function () {
    return route.fullPath;
  },
  function () {
    startQuiz();
  }
);

function clearAutoAdvanceTimer() {
  if (autoAdvanceTimer !== null) {
    window.clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = null;
  }
}

async function startQuiz() {
  clearAutoAdvanceTimer();
  var token = ++sessionToken;
  isLoading.value = true;
  isFinished.value = false;
  isProcessing.value = false;
  isQuestionAnswered.value = false;
  lastAnswerFeedback.value = null;
  currentIndex.value = 0;
  correctCount.value = 0;
  answeredCount.value = 0;
  wrongAnswers.value = [];

  try {
    var generated = await quizService.generateQuestions(mode.value, QUESTION_COUNT, deckId.value, isDueOnly.value);
    if (token !== sessionToken) return;
    questions.value = generated;
  } catch (error) {
    console.error('Quiz generation failed', error);
    if (token === sessionToken) questions.value = [];
  } finally {
    if (token === sessionToken) isLoading.value = false;
  }
}

var currentQuestion = computed(function () {
  return questions.value[currentIndex.value] || null;
});

var isLastQuestion = computed(function () {
  return currentIndex.value >= questions.value.length - 1;
});

var accuracyPercent = computed(function () {
  if (answeredCount.value === 0) return 0;
  return Math.min(100, Math.round((correctCount.value / answeredCount.value) * 100));
});

async function updateSchedule(question: QuizQuestion, isCorrect: boolean) {
  if (question.cardId === undefined) return;
  try {
    await memorizeStore.reviewCardById(question.cardId, isCorrect ? GRADE_CORRECT : GRADE_WRONG);
  } catch (error) {
    console.error('SM-2 update failed', error);
  }
}

function advanceToNext() {
  clearAutoAdvanceTimer();
  isQuestionAnswered.value = false;
  lastAnswerFeedback.value = null;

  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++;
  } else {
    isFinished.value = true;
    triggerConfetti();
  }
}

async function handleAnswer(payload: { isCorrect: boolean; answer: string; immediate?: boolean }) {
  var question = currentQuestion.value;
  if (!question || isFinished.value || isProcessing.value || isQuestionAnswered.value) return;

  isProcessing.value = true;
  try {
    answeredCount.value++;
    if (payload.isCorrect) {
      correctCount.value++;
    } else {
      wrongAnswers.value.push({ question: question, answer: payload.answer });
    }

    await updateSchedule(question, payload.isCorrect);

    if (payload.immediate) {
      advanceToNext();
      return;
    }

    isQuestionAnswered.value = true;
    lastAnswerFeedback.value = {
      isCorrect: payload.isCorrect,
      answer: payload.answer,
      correctAnswer: question.answer
    };

    if (appStore.quizAutoAdvance) {
      var delayMs = mode.value === 'typing' || mode.value === 'guess_device' || mode.value === 'reorder' ? 1800 : 1200;
      clearAutoAdvanceTimer();
      autoAdvanceTimer = window.setTimeout(function () {
        advanceToNext();
      }, delayMs);
    }
  } finally {
    isProcessing.value = false;
  }
}

function restartQuiz() {
  startQuiz();
}

function triggerConfetti() {
  if (correctCount.value === 0) return;
  import('canvas-confetti').then(function (confetti) {
    confetti.default({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  }).catch(function () {});
}
</script>
