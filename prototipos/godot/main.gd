extends Node2D
# Piquenique: a crianca decide quando parar. Nada se resolve sozinho.
signal said(line: String, n: int)
const HOME := Vector2(130, 180)
const CACA := Vector2(540, 850)
const BASKET := Vector2(540, 1350)
const SPOTS := [Vector2(180,1750), Vector2(420,1950), Vector2(660,1750), Vector2(900,1950), Vector2(540,2150)]
var wanted := 1
var streak := 0
var apples: Array = []
var dragging := -1
var mood := "idle"
var at_menu := false
var t := 0.0

func _ready() -> void:
	player = AudioStreamPlayer.new()
	add_child(player)
	said.connect(voice)
	at_menu = true

func new_round() -> void:
	at_menu = false
	mood = "idle"
	apples = SPOTS.map(func(p): return {"home": p, "pos": p, "in": false})
	say("ask", wanted)

func say(line: String, n := 0) -> void:
	said.emit(line, n)

func count() -> int:
	return apples.filter(func(a): return a.in).size()

func press(p: Vector2) -> void:
	if p.distance_to(HOME) < 110:
		at_menu = true
		dragging = -1
		queue.clear()
		if player: player.stop()
		return
	if at_menu:
		new_round()
		return
	if mood == "happy":
		return
	for i in apples.size():
		if apples[i].pos.distance_to(p) < 130:
			dragging = i
			return
	if p.distance_to(CACA) < 260:
		deliver()

func drag(p: Vector2) -> void:
	if dragging >= 0:
		apples[dragging].pos = p

func release(p: Vector2) -> void:
	if dragging < 0:
		return
	var a: Dictionary = apples[dragging]
	dragging = -1
	a.in = p.distance_to(BASKET) < 260
	if a.in:
		a.pos = BASKET + [Vector2(0,60), Vector2(-75,45), Vector2(75,45), Vector2(-38,95), Vector2(38,95)][count() - 1]
		say("count", count())
	else:
		a.pos = a.home

func deliver() -> void:
	var n := count()
	if n == wanted:
		mood = "happy"
		streak += 1
		say("yes", n)
		if streak >= 2 and wanted < 3:
			wanted += 1
			streak = 0
		if is_inside_tree():
			get_tree().create_timer(2.5).timeout.connect(new_round)
	elif n < wanted:
		mood = "oops"
		streak = 0
		say("more", wanted)
	else:
		mood = "oops"
		streak = 0
		var extra := n - wanted
		for a in apples:
			if extra > 0 and a.in:
				a.in = false
				a.pos = a.home
				extra -= 1
		say("too_many", wanted)

func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventScreenTouch:
		if e.index > 0: return
		if e.pressed: press(e.position)
		else: release(e.position)
	elif e is InputEventScreenDrag and e.index == 0:
		drag(e.position)

func _process(d: float) -> void:
	t += d
	if player and not player.playing and not queue.is_empty():
		player.stream = load("res://audio/%s.mp3" % queue.pop_front())
		player.play()
	queue_redraw()

var cache := {}
var player: AudioStreamPlayer
var queue: Array = []

func tex(key: String) -> Texture2D:
	if not cache.has(key):
		cache[key] = load("res://art/%s.png" % key)
	return cache[key]

func voice(line: String, n: int) -> void:
	var key := line
	if line in ["ask", "count", "more"]:
		key = "%s_%d" % [line, n]
	# uma contagem nova interrompe; o resto espera a vez
	if line == "count" or line == "more" or line == "too_many" or line == "yes":
		queue.clear()
		player.stop()
	queue.append(key)

func sprite(key: String, pos: Vector2, scale_v := Vector2.ONE, rot := 0.0) -> void:
	var t2 := tex(key)
	draw_set_transform(pos, rot, scale_v)
	draw_texture(t2, -t2.get_size() / 2)
	draw_set_transform(Vector2.ZERO)

func shadow(pos: Vector2, w: float) -> void:
	draw_set_transform(pos, 0, Vector2(1, 0.3))
	draw_circle(Vector2.ZERO, w, Color(0, 0, 0, 0.22))
	draw_set_transform(Vector2.ZERO)

func _draw() -> void:
	var view := get_viewport_rect().size
	var bg := tex("bg")
	var k: float = max(view.x / bg.get_width(), view.y / bg.get_height())
	draw_texture_rect(bg, Rect2((view - bg.get_size() * k) / 2, bg.get_size() * k), false)
	# casinha
	draw_circle(HOME, 95, Color("#fff8e7"))
	draw_colored_polygon(PackedVector2Array([HOME + Vector2(-62, -2), HOME + Vector2(0, -62), HOME + Vector2(62, -2)]), Color("#e0533d"))
	draw_rect(Rect2(HOME + Vector2(-42, -4), Vector2(84, 58)), Color("#f2a43c"))
	draw_rect(Rect2(HOME + Vector2(-13, 18), Vector2(26, 36)), Color("#7a4a2a"))
	if at_menu:
		var pulse := 1.0 + sin(t * 3) * 0.05
		draw_circle(Vector2(540, 1300), 250 * pulse, Color("#fff8e7"))
		draw_colored_polygon(PackedVector2Array([Vector2(470, 1170), Vector2(680, 1300), Vector2(470, 1430)]), Color("#43a047"))
		shadow(CACA + Vector2(0, 230), 220)
		sprite("caca_idle", CACA)
		return
	# Caca: respira, pula quando acerta, balanca quando estranha
	var p := CACA
	var sc := Vector2(1.0 - sin(t * 2.2) * 0.012, 1.0 + sin(t * 2.2) * 0.022)
	var rot := 0.0
	if mood == "happy":
		p.y -= abs(sin(t * 7)) * 90
	elif mood == "oops":
		rot = sin(t * 9) * 0.05
	shadow(CACA + Vector2(0, 310), 240)
	sprite("caca_" + mood, p, sc, rot)
	# balao do pedido: macas e algarismo
	var bw := 130.0 * wanted + 190.0
	var box := Rect2(Vector2(540 - bw / 2, 330), Vector2(bw, 180))
	var st := StyleBoxFlat.new()
	st.bg_color = Color("#fff8e7")
	st.set_corner_radius_all(90)
	st.shadow_size = 14
	st.shadow_color = Color(0, 0, 0, 0.2)
	draw_style_box(st, box)
	for i in wanted:
		sprite("apple", Vector2(box.position.x + 100 + i * 130, 420), Vector2(0.55, 0.55))
	draw_string(ThemeDB.fallback_font, Vector2(box.end.x - 130, 472), str(wanted), HORIZONTAL_ALIGNMENT_LEFT, -1, 150, Color("#c62828"))
	shadow(BASKET + Vector2(0, 190), 210)
	sprite("basket", BASKET)
	for i in apples.size():
		var a: Dictionary = apples[i]
		var big := 1.2 if i == dragging else 1.0
		if not a.in:
			shadow(a.pos + Vector2(0, 105), 85)
		sprite("apple", a.pos, Vector2(big, big), sin(t * 2 + i) * 0.04)
	if mood == "happy":
		for i in 14:
			var q := Vector2(80 + fmod(i * 173.0, 920.0), fmod(t * 420 + i * 211.0, 1500.0) + 200)
			draw_circle(q, 16, Color.from_hsv(fmod(i * 0.137, 1.0), 0.75, 1.0))
