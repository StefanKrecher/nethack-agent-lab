import unittest
import copy
from tools.validate_checkpoint import validate, validate_transition
from tools.validate_repo import runtime_path_allowed, secret_findings

def fixture():
    # Independent synthetic fixture; never use the live checkpoint as a test case.
    return dict(schema_version=1, sequence=1, run_id="test-run", status="active",
        observed_at="2026-01-01T00:00:00Z", checkpointed_at="2026-01-01T00:01:00Z",
        base_revision="fixture", game=dict(server="test", variant="vanilla", version="3.6.7", character="fixture", role="Valkyrie", race="dwarf", alignment="lawful"),
        position=dict(branch="main", dungeon_level=5,max_dungeon_level=6,turn=150,x=1,y=2),
        stats=dict(hp=10,hp_max=15,power=2,power_max=2,ac=0,xl=2,hunger="normal",encumbrance="unburdened"),
        confirmed_protections=[], hypotheses=[], status_effects=[], inventory=[], identified_items=[], map_summary=[], known_risks=[], escape_options=[],
        objective="test", next_action="test", pending_prompt=None, evidence=[], model_metadata=dict(model=None,reasoning=None,source=None))

class CheckpointTests(unittest.TestCase):
    def setUp(self):
        self.old = fixture()
        self.new = copy.deepcopy(self.old)
        self.new["sequence"] += 1
        self.new["position"]["turn"] += 1
    def test_valid(self): self.assertEqual(validate(self.old), [])
    def test_missing(self):
        del self.new["next_action"]
        self.assertTrue(validate(self.new))
    def test_hp(self):
        self.new["stats"]["hp"] = 20
        self.assertTrue(validate(self.new))
    def test_depth(self):
        self.new["position"]["max_dungeon_level"] = 1
        self.assertTrue(validate(self.new))
    def test_bad_type(self):
        self.new["game"]["role"] = 10
        self.assertTrue(validate(self.new))
    def test_time_order(self):
        self.new["observed_at"]="2026-01-01T00:02:00Z"
        self.assertTrue(validate(self.new))
    def test_valid_transition(self): self.assertEqual(validate_transition(self.old,self.new),[])
    def test_unchanged(self): self.assertEqual(validate_transition(self.old,self.old),[])
    def test_skipped_sequence(self):
        self.new["sequence"] += 1
        self.assertTrue(validate_transition(self.old,self.new))
    def test_turn_regression(self):
        self.new["position"]["turn"] = 10
        self.assertTrue(validate_transition(self.old,self.new))
    def test_depth_regression(self):
        self.new["position"]["max_dungeon_level"] = 5
        self.assertTrue(validate_transition(self.old,self.new))
    def test_new_run_blocked(self):
        self.new["run_id"]="new"
        self.assertTrue(validate_transition(self.old,self.new))
    def test_new_run_after_end(self):
        self.old["status"]="dead"
        self.new["run_id"]="new"
        self.new["position"]["turn"]=1
        self.assertEqual(validate_transition(self.old,self.new),[])
    def test_no_revive(self):
        self.old["status"]="dead"
        self.assertTrue(validate_transition(self.old,self.new))
    def test_identity_change(self):
        self.new["game"]["version"]="5.0.0"
        self.assertTrue(validate_transition(self.old,self.new))
    def test_runtime_paths(self):
        self.assertTrue(runtime_path_allowed("state/current_run.json"))
        self.assertTrue(runtime_path_allowed("runs/test/report.md"))
        self.assertFalse(runtime_path_allowed("state/checkpoint.schema.json"))
        self.assertFalse(runtime_path_allowed("AGENTS.md"))
        self.assertFalse(runtime_path_allowed(".github/workflows/validate.yml"))
    def test_secret_detection(self):
        fake = "github_" + "pat_" + "a"*30
        self.assertTrue(secret_findings(fake))
        self.assertFalse(secret_findings("Never store credentials"))
