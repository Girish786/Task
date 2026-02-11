Pod::Spec.new do |s|
  s.name         = "RNWorklets"
  s.version      = "1.6.2"
  s.summary      = "Alias podspec for react-native-worklets-core to satisfy RNWorklets dependency"
  s.homepage     = "https://github.com/margelo/react-native-worklets-core"
  s.license      = { :type => 'MIT' }
  s.authors      = { "" => "" }

  s.platforms    = { :ios => "11.0" }
  s.source       = { :path => "../node_modules/react-native-worklets-core" }
  s.source_files = "ios/**/*.{h,m,mm}", "cpp/**/*.{h,cpp}"
  s.pod_target_xcconfig = { "DEFINES_MODULE" => "YES" }
  s.requires_arc = true
end
