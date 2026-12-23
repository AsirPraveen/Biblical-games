// Builds the prototype into one self-contained page: build/index.html.
// Run: dart run tool/build.dart
// Add `auto` to make build/auto.html, a copy that plays itself.
// ignore_for_file: avoid_print
import 'dart:io';

void main(List<String> args) {
  final auto = args.contains('auto');
  final out = auto ? 'build/auto.html' : 'build/index.html';
  Directory('build').createSync();
  final r = Process.runSync(Platform.resolvedExecutable, [
    'compile', 'js', '-O2', '--no-source-maps', '-DAUTO=$auto', //
    '-o', 'build/${auto ? 'auto' : 'main'}.js', 'web/main.dart',
  ]);
  if (r.exitCode != 0) {
    stderr.write('${r.stdout}${r.stderr}');
    exit(1);
  }
  // "</" would end the script tag early.
  String inline(String path) =>
      File(path).readAsStringSync().replaceAll('</', r'<\/');
  final page = File('web/index.html')
      .readAsStringSync()
      .replaceFirst('/*BATTLE*/', inline('assets/content/battle.json'))
      .replaceFirst('/*WORLD*/', inline('assets/content/world.json'))
      .replaceFirst('/*SCRIPT*/', inline('build/${auto ? 'auto' : 'main'}.js'));
  File(out).writeAsStringSync(page);
  print('$out: ${page.length ~/ 1024} KB');
}
