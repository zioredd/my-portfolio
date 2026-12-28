// A payment check in miniature: a waiter's phone, an API, a ledger and a bank.
// The delays are real timers and the race between two waiters is a real race.

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const jitter = (base) => base + Math.random() * 130;

// What the pretend bank answers for each kind of reference.
export const BANK = {
  good: "completed",
  pending: "pending",
  wrong: "wrong-account",
  down: "timeout",
};

export function createSystem(emit) {
  const ledger = new Map(); // reference -> "checking" | "used"

  async function bank(kind) {
    await wait(jitter(kind === "down" ? 900 : 420));
    return BANK[kind];
  }

  async function check(who, ref, kind, guard) {
    emit(who, "api", "check");
    await wait(jitter(160));

    if (guard) {
      // Claim and look-up are one step, like an insert on a unique column.
      if (ledger.has(ref)) {
        emit("api", "ledger", "claim");
        await wait(170);
        emit("ledger", "api", "taken", "bad");
        await wait(120);
        emit("api", who, "used", "bad");
        return "used";
      }
      ledger.set(ref, "checking");
      emit("api", "ledger", "claim");
      await wait(170);
      emit("ledger", "api", "claimed");
    } else {
      // The tempting version: look first, write later. There's a gap between.
      const seen = ledger.has(ref);
      emit("api", "ledger", "look");
      await wait(170);
      emit("ledger", "api", seen ? "taken" : "unseen", seen ? "bad" : undefined);
      if (seen) {
        await wait(120);
        emit("api", who, "used", "bad");
        return "used";
      }
    }

    await wait(110);
    emit("api", "bank", "ask");
    const answer = await bank(kind);
    emit("bank", "api", answer, answer === "completed" ? "good" : "bad");
    await wait(110);

    if (answer === "completed") {
      ledger.set(ref, "used");
      emit("api", "ledger", "record");
      await wait(150);
      emit("api", who, "paid", "good");
      return "paid";
    }
    // Nothing was accepted, so the reference must be free to try again.
    if (guard) {
      ledger.delete(ref);
      emit("api", "ledger", "release");
      await wait(150);
    }
    emit("api", who, answer, "bad");
    return answer;
  }

  return { check, reset: () => ledger.clear() };
}
