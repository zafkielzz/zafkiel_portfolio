extends SceneTree
## Renders the page backgrounds inside Lumi's world (repo Lumi_Agent). OUT = folder for the PNGs, ONLY = one scene name:
##   OUT=/full/path godot --path <Lumi_Agent>/world --rendering-method forward_plus --resolution 1920x824 -s <this file>
## FRAMES = n renders n pictures of one seamless loop instead (<name>_000.jpg ...). 200 frames at 24 fps to video:
##   ffmpeg -framerate 24 -i home_night_%03d.jpg -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart hero-home-night.mp4
const GARDEN := [Vector3(-13.0, 3.0, 12.5), Vector3(-19.4, 2.2, 1.5), 40, Vector3(-15.2, 0, 2.5), Vector3(-24, 0, 0)]
const LOOP := 25.0 / 3.0  # five breaths of the Idle animation (1.667 s each)
# name: [hour, ambient light, fog] + [eye, target, lens, Lumi at, Lumi looks at, (friend at)]. Lumi stands on the right: the text is on the left.
var scenes := {
	"home_morning": [7.2, 0.5, 0.005] + GARDEN,
	"home_afternoon": [17.0, 0.45, 0.006] + GARDEN,
	"home_night": [22.0, 0.3, 0.002] + GARDEN,
	"projects": [16.9, 0.5, 0.006, Vector3(-19.5, 8.6, -21), Vector3(-11, 7.4, -15.6), 44, Vector3(-15, 6, -14.5), Vector3(8, 0, 6)],
	"education": [16.0, 0.3, 0.0, Vector3(-15.2, 3.0, -15.8), Vector3(-24, 1.9, -17.2), 52, Vector3(-20, 0, -20), Vector3(-24, 0, -14), Vector3(-22.3, 0, -18.6)],
	"skills": [12.0, 0.1, 0.0, Vector3(29.4, 2.4, -22.5), Vector3(29.6, 1.9, -36), 56, Vector3(32.4, 0, -28.6), Vector3(26, 0, -34)],
	"cover": [16.4, 0.5, 0.004, Vector3(-12.5, 3.6, 11.5), Vector3(-18, 1.2, 0), 50, Vector3(-15.4, 0, 3.4), Vector3(-24, 0, 1)],   # project card, 1600x1000
	"contact": [17.2, 0.5, 0.005, Vector3(8, 3.2, 27), Vector3(16, 1.7, 14.3), 44, Vector3(14.3, 0, 23.0), Vector3(23, 0, 21), Vector3(13.4, 0, 21.0)],
}

var _sky := MultiMeshInstance3D.new()


func _stand(who: Walker, at: Vector3, look: Vector3) -> void:
	who.global_position = at + Vector3.UP * 0.02
	who.look_at(Vector3(look.x, at.y + 0.02, look.z))
	who.play("Idle")


## One moment of the loop, t from 0 to 1: everybody breathes, Lumi looks at the visitor (also in the still), then at the garden, plants sway.
func _pose(main: Node3D, eye: Vector3, t: float) -> void:
	for n in main.world.get_children():
		if n is Walker:
			var length: float = n._anim.current_animation_length
			n._anim.seek(fmod(t * roundf(LOOP / length), 1.0) * length, true)
		elif n is Node3D and n.get_child_count() > 0:
			var model := n.get_child(n.get_child_count() - 1) as Node3D
			var file := model.scene_file_path.get_file() if model else ""
			if file.begins_with("flowers") or file.begins_with("tree"):
				var reach := 0.045 if file.begins_with("flowers") else 0.01
				model.rotation.z = sin(TAU * (t * 3.0) + n.position.x) * reach
	var lumi: Walker = main.lumi
	var look := 1.0 - smoothstep(0.35, 0.44, t) * (1.0 - smoothstep(0.80, 0.90, t))
	var to_eye := lumi.global_position.direction_to(eye)
	var turn := clampf(lumi.facing().signed_angle_to(Vector3(to_eye.x, 0, to_eye.z), Vector3.UP), -1.2, 1.2)
	var bones: Skeleton3D = lumi.model.find_children("*", "Skeleton3D", true, false)[0]
	for part: Array in [["Torso", 0.2], ["Head", 0.8]]:
		var i := bones.find_bone(part[0])
		bones.set_bone_pose_rotation(i, bones.get_bone_pose_rotation(i) * Quaternion(Vector3.UP, turn * part[1] * look))


func _stars(main: Node3D) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	var dot := SphereMesh.new()
	dot.radius = 0.12
	dot.height = 0.24
	var glow := StandardMaterial3D.new()
	glow.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	glow.albedo_color = Color(1, 0.95, 0.85)
	glow.disable_fog = true
	dot.material = glow
	var all := MultiMesh.new()
	all.transform_format = MultiMesh.TRANSFORM_3D
	all.mesh = dot
	all.instance_count = 500
	for i in all.instance_count:
		var way := Vector3(rng.randf_range(-1, 1), rng.randf_range(0.12, 1), rng.randf_range(-1, 1)).normalized()
		all.set_instance_transform(i, Transform3D(Basis().scaled(Vector3.ONE * rng.randf_range(0.4, 1.3)), way * 70))
	_sky.multimesh = all
	main.add_child(_sky)


func _initialize() -> void:
	var main: Node3D = load("res://main.tscn").instantiate()
	root.add_child(main)
	await process_frame
	var world: World = main.world
	main.set_process(false)
	main._hud.queue_free()
	world.set_physics_process(false)
	for n in world.get_children():
		if n is Walker:
			n.set_physics_process(false)
			n._anim.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
			if n.kind == "zombie":
				n.global_position = Vector3(0, -50, 0)
	root.msaa_3d = Viewport.MSAA_8X
	root.positional_shadow_atlas_size = 8192
	RenderingServer.directional_shadow_atlas_set_size(8192, true)
	RenderingServer.directional_soft_shadow_filter_set_quality(RenderingServer.SHADOW_QUALITY_SOFT_ULTRA)
	var env: Environment = world._env
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.ssao_enabled = true
	env.ssao_intensity = 2.5
	env.ssil_enabled = true
	env.glow_enabled = true
	env.glow_intensity = 0.5
	env.glow_bloom = 0.08
	env.fog_enabled = true
	env.fog_sky_affect = 0.15
	var cam := Camera3D.new()
	main.add_child(cam)
	cam.make_current()
	var lens := CameraAttributesPractical.new()
	lens.dof_blur_far_enabled = true
	lens.dof_blur_far_distance = 26
	lens.dof_blur_far_transition = 30
	lens.dof_blur_amount = 0.05
	cam.attributes = lens
	_stars(main)
	for name: String in scenes:
		if OS.get_environment("ONLY") and not name.begins_with(OS.get_environment("ONLY")):
			continue
		var s: Array = scenes[name]
		world.hour = s[0]
		world._light()
		var low := 1.0 - clampf((minf(s[0] - 6.0, 18.0 - s[0])) / 4.0, 0, 1) if s[0] > 6 and s[0] < 18 else 0.0
		world._sun.light_color = Color(1, 0.98, 0.93).lerp(Color(1.0, 0.62, 0.34), low)
		world._sun.light_energy = lerpf(0.9, 1.9, low) if s[0] > 6 and s[0] < 18 else 0.0
		world._sun.visible = world._sun.light_energy > 0
		if low > 0:
			world._sky.sky_top_color = Color(0.30, 0.55, 0.90).lerp(Color(0.36, 0.33, 0.52), low)
			world._sky.sky_horizon_color = Color(0.75, 0.86, 0.95).lerp(Color(1.0, 0.62, 0.36), low)
			env.ambient_light_color = Color(0.95, 0.97, 1.0).lerp(Color(0.72, 0.6, 0.75), low)
		env.ambient_light_energy = s[1]
		env.fog_density = s[2]
		_sky.visible = world.daylight() < 0.3
		env.fog_light_color = world._sky.sky_horizon_color
		_stand(main.lumi, s[6], s[7])
		_stand(main.friend, s[8] if s.size() > 8 else Vector3(0, -50, 0), s[7])
		cam.fov = s[5]
		cam.global_position = s[3]
		cam.look_at(s[4])
		_pose(main, s[3], 0.0)
		for i in 12:
			await process_frame
		await RenderingServer.frame_post_draw
		var file := "%s/%s" % [OS.get_environment("OUT"), name]
		root.get_texture().get_image().save_png(file + ".png")
		var frames := int(OS.get_environment("FRAMES"))
		for i in frames:
			_pose(main, s[3], float(i) / frames)
			await process_frame
			await RenderingServer.frame_post_draw
			root.get_texture().get_image().save_jpg("%s_%03d.jpg" % [file, i], 0.97)
	quit()
