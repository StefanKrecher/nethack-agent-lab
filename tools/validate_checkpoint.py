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
    errors.extend(check_schema(data, template))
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
    a, z = utc(data.get("observed_at")), utc(data.get("checkpointed_at"))
    if a and z and a > z:
        errors.append("observation is newer than checkpoint")
    if status != "uninitialized" and not isinstance(data.get("base_revision"), str):
        errors.append("initialized checkpoint needs base_revision")
    return errors

def utc(v):
    try:
        p = datetime.fromisoformat(v.replace("Z", "+00:00"))
        return p if p.utcoffset() is not None else None
    except (ValueError, AttributeError, TypeError):
        return None

def check_schema(value, schema, path="$"):
    """Validate the keywords used in checkpoint.schema.json (not a general JSON Schema engine)."""
    errors = []
    kinds = {"null": lambda v: v is None, "string": lambda v: isinstance(v, str),
             "integer": lambda v: type(v) is int, "number": lambda v: type(v) in (int,float),
             "object": lambda v: isinstance(v, dict), "array": lambda v: isinstance(v, list),
             "boolean": lambda v: type(v) is bool}
    types = schema.get("type")
    if types and not any(kinds[t](value) for t in ([types] if isinstance(types, str) else types)):
        return [f"{path}: wrong type"]
    if "const" in schema and value != schema["const"]:
        errors.append(f"{path}: wrong constant")
    if "enum" in schema and value not in schema["enum"]:
        errors.append(f"{path}: not in enum")
    if isinstance(value, dict):
        for k in schema.get("required", []):
            if k not in value:
                errors.append(f"{path}.{k}: missing")
        for k, s in schema.get("properties", {}).items():
            if k in value:
                errors.extend(check_schema(value[k], s, f"{path}.{k}"))
    if isinstance(value, list) and "items" in schema:
        for i, v in enumerate(value):
            errors.extend(check_schema(v, schema["items"], f"{path}[{i}]"))
    if isinstance(value, str) and len(value) < schema.get("minLength", 0):
        errors.append(f"{path}: too short")
    if type(value) in (int, float) and "minimum" in schema and value < schema["minimum"]:
        errors.append(f"{path}: below minimum")
    return errors

TERMINAL = {"dead", "ascended", "ended"}
def validate_transition(old, new):
    if old == new:
        return []
    errors = []
    if type(old.get("sequence")) is not int or new.get("sequence") != old["sequence"] + 1:
        errors.append("checkpoint sequence must advance by exactly one")
    if new.get("status") == "uninitialized":
        errors.append("cannot reset to uninitialized")
    a, b = utc(old.get("checkpointed_at")), utc(new.get("checkpointed_at"))
    if a and b and b < a:
        errors.append("checkpoint time regressed")
    if old.get("run_id") != new.get("run_id"):
        if old.get("status") not in TERMINAL | {"uninitialized"}:
            errors.append("new run before previous run ended")
    else:
        if old.get("status") in TERMINAL and new.get("status") != old.get("status"):
            errors.append("terminal run cannot be revived")
        for field in ("turn", "max_dungeon_level"):
            x, y = old.get("position", {}).get(field), new.get("position", {}).get(field)
            if type(x) is int and (type(y) is not int or y < x):
                errors.append(f"{field} regressed or became unknown")
        for field in ("server", "variant", "version", "character"):
            x, y = old.get("game", {}).get(field), new.get("game", {}).get(field)
            if x is not None and x != y:
                errors.append(f"same-run identity changed: {field}")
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
