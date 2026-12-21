"""Structural checks for Ensslin checkpoint; no external dependencies."""
import json
import sys
from datetime import datetime
from pathlib import Path

def validate(data):
    errors = []
    def require(ok, message):
        if not ok:
            errors.append(message)
    if not isinstance(data, dict):
        return ["checkpoint must be an object"]
    template = json.loads((Path(__file__).resolve().parents[1] / "state/checkpoint.schema.json").read_text())
    for key in template["required"]:
        require(key in data, f"missing {key}")
    require(data.get("schema_version") == 1, "unsupported schema version")
    seq = data.get("sequence")
    require(type(seq) is int and seq >= 0, "sequence must be nonnegative integer")
    status = data.get("status")
    require(status in ("uninitialized", "active", "paused", "blocked", "dead", "ascended", "ended"), "invalid status")
    for key in ("game", "position", "stats", "model_metadata"):
        obj = data.get(key)
        require(isinstance(obj, dict), f"{key} must be an object")
        if isinstance(obj, dict):
            for field in template["properties"][key]["required"]:
                require(field in obj, f"missing {key}.{field}")
    for key in ("confirmed_protections", "hypotheses", "status_effects", "inventory", "identified_items", "map_summary", "known_risks", "escape_options", "evidence"):
        require(isinstance(data.get(key), list), f"{key} must be an array")
    for key in ("objective", "next_action"):
        require(isinstance(data.get(key), str) and bool(data[key].strip()), f"{key} must be nonempty")
    for key in ("observed_at", "checkpointed_at"):
        val = data.get(key)
        if val is not None:
            try:
                require(isinstance(val, str) and datetime.fromisoformat(val.replace("Z", "+00:00")).utcoffset() is not None and val.endswith(("Z", "+00:00")), f"{key} must be UTC")
            except (ValueError, AttributeError, TypeError):
                errors.append(f"{key} must be UTC timestamp")
    run = data.get("run_id")
    if status == "uninitialized":
        require(seq == 0 and run is None, "uninitialized: sequence 0, null run_id")
    else:
        require(isinstance(run, str) and bool(run.strip()), "initialized run needs run_id")
        require(type(seq) is int and seq > 0, "initialized run needs positive sequence")
        require(isinstance(data.get("observed_at"), str) and isinstance(data.get("checkpointed_at"), str), "initialized run needs timestamps")
        game = data.get("game")
        if isinstance(game, dict):
            for key in ("server", "variant", "version", "character"):
                require(isinstance(game.get(key), str) and bool(game[key].strip()), f"initialized run needs game.{key}")
    stats = data.get("stats")
    if isinstance(stats, dict):
        for key in ("hp", "hp_max", "power", "power_max", "ac", "xl"):
            val = stats.get(key)
            require(val is None or type(val) is int, f"stats.{key} must be int or null")
        hp, maxhp = stats.get("hp"), stats.get("hp_max")
        if type(hp) is int and type(maxhp) is int:
            require(maxhp > 0 and hp <= maxhp, "inconsistent HP")
        if status == "active" and type(hp) is int:
            require(hp > 0, "active character cannot have nonpositive HP")
    pos = data.get("position")
    if isinstance(pos, dict):
        for key in ("turn", "dungeon_level", "max_dungeon_level", "x", "y"):
            val = pos.get(key)
            require(val is None or (type(val) is int and val >= 0), f"position.{key} must be nonnegative int or null")
        dl, maxdl = pos.get("dungeon_level"), pos.get("max_dungeon_level")
        if type(dl) is int and type(maxdl) is int:
            require(maxdl >= dl, "max dungeon level below current")
    return errors

if __name__ == "__main__":
    try:
        errors = validate(json.loads(Path(sys.argv[1]).read_text()))
    except (OSError, ValueError, IndexError) as exc:
        print(f"Invalid input: {exc}", file=sys.stderr)
        sys.exit(2)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        sys.exit(1)
    print("Checkpoint structure valid")
