package logger

import "testing"

func TestNew(t *testing.T) {
	for _, level := range []string{"debug", "info", "warn", "error"} {
		logger, err := New(level, false)
		if err != nil || logger == nil {
			t.Fatalf("level %s: %v", level, err)
		}
	}
	if _, err := New("trace", true); err == nil {
		t.Fatal("expected invalid level error")
	}
}
