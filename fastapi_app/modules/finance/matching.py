from fastapi_app.core.ai_engine import ai_engine


async def fuzzy_match_transactions(tx_a_list: list[dict], tx_b_list: list[dict]) -> list[dict]:
    matches = []
    for tx_a in tx_a_list:
        best, best_score = None, 0
        for tx_b in tx_b_list:
            result = ai_engine.classify_reconcile(tx_a, tx_b)
            if result.get("match") and result["confidence"] > best_score:
                best_score = result["confidence"]
                best = {"a": tx_a, "b": tx_b, "confidence": result["confidence"], "reason": result.get("reason", "")}
        if best and best_score > 0.7:
            matches.append(best)
    return matches
